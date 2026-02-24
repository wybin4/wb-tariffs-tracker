import { google } from 'googleapis';
import { googleAuth } from './google-auth.service.js';

export class GoogleSheetsService {
    private sheets = google.sheets({ version: 'v4', auth: googleAuth.getJWT() });

    async updateSheet(spreadsheetId: string, range: string, values: any[][]) {
        await this.sheets.spreadsheets.values.update({
            spreadsheetId,
            range,
            valueInputOption: 'RAW',
            requestBody: { values }
        });
    }

    async clearSheet(spreadsheetId: string, range: string) {
        await this.sheets.spreadsheets.values.clear({
            spreadsheetId,
            range
        });
    }

    async getSpreadsheet(spreadsheetId: string) {
        const response = await this.sheets.spreadsheets.get({
            spreadsheetId
        });
        return response.data;
    }

    async addSheet(spreadsheetId: string, title: string) {
        const response = await this.sheets.spreadsheets.batchUpdate({
            spreadsheetId,
            requestBody: {
                requests: [{
                    addSheet: {
                        properties: {
                            title
                        }
                    }
                }]
            }
        });
        return response.data;
    }
}

export const googleSheetsService = new GoogleSheetsService();