export interface TariffModel {
    id: number;
    date: string;
    warehouse_name: string;
    geo_name: string | null;
    box_delivery_base: number;
    box_delivery_liter: number;
    box_delivery_coef_expr: number;
    box_storage_base: number;
    box_storage_liter: number;
    box_storage_coef_expr: number;
    dt_next_box: string | null;
    dt_till_max: string | null;
    created_at: Date;
    updated_at: Date;
}

export class TariffModel {
    static fromDB(row: any): TariffModel {
        return {
            id: row.id,
            date: row.date,
            warehouse_name: row.warehouse_name,
            geo_name: row.geo_name,
            box_delivery_base: Number(row.box_delivery_base),
            box_delivery_liter: Number(row.box_delivery_liter),
            box_delivery_coef_expr: Number(row.box_delivery_coef_expr),
            box_storage_base: Number(row.box_storage_base),
            box_storage_liter: Number(row.box_storage_liter),
            box_storage_coef_expr: Number(row.box_storage_coef_expr),
            dt_next_box: row.dt_next_box,
            dt_till_max: row.dt_till_max,
            created_at: row.created_at,
            updated_at: row.updated_at
        };
    }
}