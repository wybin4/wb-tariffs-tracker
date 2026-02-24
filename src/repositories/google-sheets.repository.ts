import { Knex } from "knex";
import knex from "@/postgres/knex";
import { Spreadsheet, SpreadsheetModel } from "@/models/google-sheets.model";

export class SpreadsheetsRepository {
    constructor(private db: Knex = knex) { }

    async *getAllIds(batchSize: number = 100): AsyncGenerator<string[]> {
        let offset = 0;

        while (true) {
            const rows = await this.db<Spreadsheet>('spreadsheets')
                .select('*')
                .limit(batchSize)
                .offset(offset);

            if (rows.length === 0) break;

            yield rows.map(row => row.spreadsheet_id);
            offset += batchSize;
        }
    }

    async *getAll(batchSize: number = 100): AsyncGenerator<Spreadsheet[]> {
        let offset = 0;

        while (true) {
            const rows = await this.db<Spreadsheet>('spreadsheets')
                .select('*')
                .limit(batchSize)
                .offset(offset);

            if (rows.length === 0) break;

            yield rows.map(SpreadsheetModel.fromDB);
            offset += batchSize;
        }
    }

    async findById(spreadsheetId: string): Promise<Spreadsheet | null> {
        const row = await this.db<Spreadsheet>('spreadsheets')
            .where('spreadsheet_id', spreadsheetId)
            .first();

        return row ? SpreadsheetModel.fromDB(row) : null;
    }

    async getAllSimple(): Promise<Spreadsheet[]> {
        const rows = await this.db<Spreadsheet>('spreadsheets').select('*');
        return rows.map(SpreadsheetModel.fromDB);
    }
}

export const spreadsheetsRepo = new SpreadsheetsRepository();