import { Knex } from "knex";
import env from "@/config/env/env";

export async function seed(knex: Knex) {
    const sheetIds = env.GOOGLE_SHEET_IDS.map(id => id.trim());

    const records = sheetIds.map(spreadsheet_id => ({ spreadsheet_id }));

    await knex("spreadsheets")
        .insert(records)
        .onConflict(["spreadsheet_id"])
        .ignore();
}