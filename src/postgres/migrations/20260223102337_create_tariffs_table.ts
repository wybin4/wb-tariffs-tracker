import { Knex } from "knex";

export const up = async (knex: Knex): Promise<void> => {
    await knex.schema.createTable("tariffs", (table) => {
        table.increments("id").primary();

        table.date("date").notNullable().comment("Date from API request (YYYY-MM-DD)");

        table.date("dt_next_box").nullable().comment("Date of next box tariffs");
        table.date("dt_till_max").nullable().comment("Date till max tariffs");

        table.string("warehouse_name", 255).notNullable().comment("Warehouse name");
        table.string("geo_name", 255).nullable().comment("Geographic region");

        table.decimal("box_delivery_base", 10, 2).nullable().comment("Base delivery tariff");
        table.decimal("box_delivery_liter", 10, 2).nullable().comment("Delivery tariff per liter");
        table.decimal("box_delivery_coef_expr", 10, 2).nullable().comment("Delivery coefficient expression");

        table.decimal("box_delivery_marketplace_base", 10, 2).nullable().comment("Marketplace base delivery tariff");
        table.decimal("box_delivery_marketplace_liter", 10, 2).nullable().comment("Marketplace delivery tariff per liter");
        table.decimal("box_delivery_marketplace_coef_expr", 10, 2).nullable().comment("Marketplace delivery coefficient expression");

        table.decimal("box_storage_base", 10, 2).nullable().comment("Base storage tariff");
        table.decimal("box_storage_liter", 10, 2).nullable().comment("Storage tariff per liter");
        table.decimal("box_storage_coef_expr", 10, 2).nullable().comment("Storage coefficient expression");

        table.decimal("box_storage_marketplace_base", 10, 2).nullable().comment("Marketplace base storage tariff");
        table.decimal("box_storage_marketplace_liter", 10, 2).nullable().comment("Marketplace storage tariff per liter");
        table.decimal("box_storage_marketplace_coef_expr", 10, 2).nullable().comment("Marketplace storage coefficient expression");

        table.timestamps(true, true);

        table.unique(["date", "warehouse_name"], {
            indexName: "tariffs_date_warehouse_unique"
        });

        table.index("date", "tariffs_date_idx");
        table.index("warehouse_name", "tariffs_warehouse_idx");
        table.index("box_delivery_coef_expr", "tariffs_coef_idx");
        table.index(["date", "box_delivery_coef_expr"], "tariffs_date_coef_idx");
    });
};

export const down = async (knex: Knex): Promise<void> => {
    await knex.schema.dropTableIfExists("tariffs");
};