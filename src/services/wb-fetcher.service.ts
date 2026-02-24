import env from "@/config/env/env";
import { TariffDto } from "@/dtos/tariffs.dto";
import logger from "@/utils/logger";
import axios, { AxiosError, AxiosInstance } from "axios";

export interface WarehouseData {
    warehouseName: string;
    geoName?: string;

    boxDeliveryBase: string;
    boxDeliveryLiter: string;
    boxDeliveryCoefExpr: string;
    boxStorageBase: string;
    boxStorageLiter: string;
    boxStorageCoefExpr: string;

    boxDeliveryMarketplaceBase?: string;
    boxDeliveryMarketplaceLiter?: string;
    boxDeliveryMarketplaceCoefExpr?: string;
    boxStorageMarketplaceBase?: string;
    boxStorageMarketplaceLiter?: string;
    boxStorageMarketplaceCoefExpr?: string;

    boxTypeName?: string;
    [key: string]: any;
}

export interface TariffResponseData {
    dtNextBox: string;
    dtTillMax: string;
    warehouseList: WarehouseData[];
}

export interface TariffApiResponse {
    response: {
        data: TariffResponseData;
    };
}

export class WBFetcherService {
    private client: AxiosInstance;
    private maxRetries: number = 3;
    private retryDelay: number = 2000;

    constructor() {
        this.client = axios.create({
            baseURL: env.WB_API_URL,
            timeout: 30000,
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (env.WB_API_TOKEN) {
            this.client.defaults.headers.common["Authorization"] = `Bearer ${env.WB_API_TOKEN}`;
        }

        this.client.interceptors.response.use(
            (response) => {
                logger.info(`WB API request successful: ${response.config.url}`);
                return response;
            },
            (error) => {
                logger.error(`WB API request failed: ${error.message}`);
                return Promise.reject(error);
            },
        );
    }

    async fetchTariffs(date: string): Promise<TariffDto[]> {
        let lastError: Error | null = null;

        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                logger.info(`Fetching WB tariffs (attempt ${attempt}/${this.maxRetries}) for date: ${date}...`);

                const response = await this.client.get<TariffApiResponse>("/api/v1/tariffs/box", {
                    params: { date },
                });

                if (!response.data || !response.data.response) {
                    throw new Error("Invalid API response structure");
                }

                return TariffDto.fromApiResponse(response.data, date);
            } catch (error) {
                lastError = error as Error;

                if (this.isAxiosError(error)) {
                    logger.error(`WB API error (attempt ${attempt}/${this.maxRetries}): Status: ${error.response?.status}, Message: ${error.message}`);
                } else {
                    logger.error(`Error fetching WB tariffs (attempt ${attempt}/${this.maxRetries}): ${error}`);
                }

                if (this.isAxiosError(error) && error.response?.status && error.response.status >= 400 && error.response.status < 500) {
                    logger.error("Client error detected, not retrying");
                    break;
                }

                if (attempt < this.maxRetries) {
                    logger.info(`Retrying in ${this.retryDelay}ms...`);
                    await this.delay(this.retryDelay);
                }
            }
        }

        logger.error(`Failed to fetch WB tariffs after ${this.maxRetries} attempts: ${lastError?.message}`);
        return [];
    }

    private isAxiosError(error: unknown): error is AxiosError {
        return typeof error === "object" && error !== null && "isAxiosError" in error && error.isAxiosError === true;
    }

    private delay(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}

export const wbFetcher = new WBFetcherService();