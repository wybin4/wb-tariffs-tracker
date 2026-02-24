import knex from '@/postgres/knex';
import logger from '@/utils/logger';
import { TariffModel } from '@/models/tariffs.model';
import { TariffDto } from '@/dtos/tariffs.dto';

export class TariffsRepository {
    async upsertTariffs(tariffs: TariffDto[]): Promise<void> {
        if (tariffs.length === 0) return;

        logger.info(`[TariffsRepo] Upserting ${tariffs.length} records`);

        for (const tariff of tariffs) {
            await knex('tariffs')
                .insert({
                    date: tariff.date,
                    warehouse_name: tariff.warehouseName,
                    geo_name: tariff.geoName,
                    box_delivery_base: tariff.boxDeliveryBase,
                    box_delivery_liter: tariff.boxDeliveryLiter,
                    box_delivery_coef_expr: tariff.boxDeliveryCoefExpr,
                    box_storage_base: tariff.boxStorageBase,
                    box_storage_liter: tariff.boxStorageLiter,
                    box_storage_coef_expr: tariff.boxStorageCoefExpr,
                    dt_next_box: tariff.dtNextBox,
                    dt_till_max: tariff.dtTillMax,
                })
                .onConflict(['date', 'warehouse_name'])
                .merge({
                    box_delivery_base: tariff.boxDeliveryBase,
                    box_delivery_liter: tariff.boxDeliveryLiter,
                    box_delivery_coef_expr: tariff.boxDeliveryCoefExpr,
                    box_storage_base: tariff.boxStorageBase,
                    box_storage_liter: tariff.boxStorageLiter,
                    box_storage_coef_expr: tariff.boxStorageCoefExpr,
                    dt_next_box: tariff.dtNextBox,
                    dt_till_max: tariff.dtTillMax,
                    updated_at: knex.fn.now()
                });
        }

        logger.info(`[TariffsRepo] Upsert complete`);
    }

    async getLatestTariffs(): Promise<TariffDto[]> {
        const latestDate = await knex('tariffs')
            .max('date as maxDate')
            .first();

        if (!latestDate?.maxDate) return [];

        const rows = await knex('tariffs')
            .where('date', latestDate.maxDate)
            .orderBy('box_delivery_coef_expr', 'asc');

        return TariffDto.fromModelArray(rows.map(TariffModel.fromDB));
    }
}

export const tariffsRepository = new TariffsRepository();