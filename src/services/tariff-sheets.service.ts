import { spreadsheetsRepo } from "@/repositories/google-sheets.repository";
import logger from "@/utils/logger";
import { tariffsRepository } from "@/repositories/tariffs.repository";
import { googleSheetsService } from "./google-sheets.service";
import env from "@/config/env/env";
import { TariffDto } from "@/dtos/tariffs.dto";

export class TariffsSheetService {
    private readonly sheetName: string;

    constructor() {
        this.sheetName = env.GOOGLE_SHEET_NAME || 'stocks_coefs';
    }

    async updateAllSheets(): Promise<void> {
        const spreadsheets = await spreadsheetsRepo.getAllSimple();

        if (spreadsheets.length === 0) {
            logger.warn('No spreadsheets configured');
            return;
        }

        const spreadsheetIds = spreadsheets.map(s => s.spreadsheet_id);
        logger.info(`Found ${spreadsheetIds.length} spreadsheets to update`);

        const tariffs = await tariffsRepository.getLatestTariffs();
        if (tariffs.length === 0) {
            logger.warn('No tariffs data available');
            return;
        }

        const data = this.prepareSheetData(tariffs);

        for (const spreadsheetId of spreadsheetIds) {
            try {
                await this.updateSheet(spreadsheetId, data);
                logger.info(`Updated sheet ${spreadsheetId}`);
            } catch (error) {
                const errorMessage = error instanceof Error
                    ? `${error.message} ${error.stack || ''}`
                    : String(error);

                logger.error(`Failed to update sheet ${spreadsheetId}: ${errorMessage}`);
            }
        }
    }

    private async ensureSheetExists(spreadsheetId: string): Promise<void> {
        try {
            const spreadsheet = await googleSheetsService.getSpreadsheet(spreadsheetId);
            const sheetExists = spreadsheet.sheets?.some(
                sheet => sheet.properties?.title === this.sheetName
            );

            if (!sheetExists) {
                logger.info(`Sheet "${this.sheetName}" not found, creating...`);
                await googleSheetsService.addSheet(spreadsheetId, this.sheetName);
                logger.info(`Sheet "${this.sheetName}" created`);
            }
        } catch (error) {
            throw new Error(`Failed to ensure sheet exists: ${error}`);
        }
    }

    private async updateSheet(spreadsheetId: string, data: string[][]): Promise<void> {
        await this.ensureSheetExists(spreadsheetId);
        await googleSheetsService.clearSheet(spreadsheetId, `${this.sheetName}!A:Z`);
        await googleSheetsService.updateSheet(
            spreadsheetId,
            `${this.sheetName}!A1`,
            data
        );
    }

    private prepareSheetData(tariffs: TariffDto[]): string[][] {
        const sorted = [...tariffs].sort((a, b) =>
            (a.boxDeliveryCoefExpr || 0) - (b.boxDeliveryCoefExpr || 0)
        );

        const header = [
            'Склад',
            'Регион',
            'Коэффициент доставки',
            'Коэффициент хранения',
            'Доставка (база)',
            'Доставка (литр)',
            'Хранение (база)',
            'Хранение (литр)',
            'Дата'
        ];

        const rows = sorted.map(t => {
            let dateStr = '';
            if (t.date) {
                const date = new Date(t.date);
                dateStr = date.toLocaleDateString('ru-RU');
            }

            return [
                t.warehouseName || '',
                t.geoName || '',
                String(t.boxDeliveryCoefExpr || '0'),
                String(t.boxStorageCoefExpr || '0'),
                String(t.boxDeliveryBase || '0'),
                String(t.boxDeliveryLiter || '0'),
                String(t.boxStorageBase || '0'),
                String(t.boxStorageLiter || '0'),
                dateStr
            ];
        });

        return [header, ...rows];
    }
}

export const tariffsSheetService = new TariffsSheetService();