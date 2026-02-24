export interface TariffDto {
    date: string;
    warehouseName: string;
    geoName: string | null;
    boxDeliveryBase: number;
    boxDeliveryLiter: number;
    boxDeliveryCoefExpr: number;
    boxStorageBase: number;
    boxStorageLiter: number;
    boxStorageCoefExpr: number;
    dtNextBox: string | null;
    dtTillMax: string | null;
}

export class TariffDto {
    static fromApiResponse(apiResponse: any, date: string): TariffDto[] {
        const { dtNextBox, dtTillMax, warehouseList } = apiResponse.response.data;

        return warehouseList.map((warehouse: any) => ({
            date,
            warehouseName: warehouse.warehouseName,
            geoName: warehouse.geoName || null,

            boxDeliveryBase: TariffDto.firstValidNumber([
                warehouse.boxDeliveryBase,
                warehouse.boxDeliveryMarketplaceBase
            ]),

            boxDeliveryLiter: TariffDto.firstValidNumber([
                warehouse.boxDeliveryLiter,
                warehouse.boxDeliveryMarketplaceLiter
            ]),

            boxDeliveryCoefExpr: TariffDto.firstValidNumber([
                warehouse.boxDeliveryCoefExpr,
                warehouse.boxDeliveryMarketplaceCoefExpr
            ]),

            boxStorageBase: TariffDto.firstValidNumber([
                warehouse.boxStorageBase,
                warehouse.boxStorageMarketplaceBase
            ]),

            boxStorageLiter: TariffDto.firstValidNumber([
                warehouse.boxStorageLiter,
                warehouse.boxStorageMarketplaceLiter
            ]),

            boxStorageCoefExpr: TariffDto.firstValidNumber([
                warehouse.boxStorageCoefExpr,
                warehouse.boxStorageMarketplaceCoefExpr
            ]),

            dtNextBox: dtNextBox || null,
            dtTillMax: dtTillMax || null,
            rawData: warehouse
        }));
    }

    static firstValidNumber(values: (string | undefined)[]): number {
        for (const val of values) {
            if (val && val !== '-') {
                const num = parseFloat(val.replace(',', '.'));
                if (!isNaN(num)) return num;
            }
        }
        return 0;
    }

    static fromModel(model: any): TariffDto {
        return {
            date: model.date,
            warehouseName: model.warehouse_name,
            geoName: model.geo_name,
            boxDeliveryBase: model.box_delivery_base,
            boxDeliveryLiter: model.box_delivery_liter,
            boxDeliveryCoefExpr: model.box_delivery_coef_expr,
            boxStorageBase: model.box_storage_base,
            boxStorageLiter: model.box_storage_liter,
            boxStorageCoefExpr: model.box_storage_coef_expr,
            dtNextBox: model.dt_next_box,
            dtTillMax: model.dt_till_max,
        };
    }

    static fromModelArray(models: any[]): TariffDto[] {
        return models.map(TariffDto.fromModel);
    }
}