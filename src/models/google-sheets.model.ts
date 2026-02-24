export interface Spreadsheet {
    spreadsheet_id: string;
}

export class SpreadsheetModel {
    static fromDB(row: any): Spreadsheet {
        return {
            spreadsheet_id: row.spreadsheet_id,
        };
    }

    static toDB(model: Partial<Spreadsheet>): any {
        const dbRow: any = {};
        if (model.spreadsheet_id) dbRow.spreadsheet_id = model.spreadsheet_id;
        return dbRow;
    }
}