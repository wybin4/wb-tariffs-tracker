import logger from '@/utils/logger.js';
import { wbFetcher } from '@/services/wb-fetcher.service.js';
import { tariffsRepository } from '@/repositories/tariffs.repository.js';

export class TariffsOrchestrator {
    async fetchAndSaveToday(): Promise<void> {
        const today = new Date().toISOString().split('T')[0];

        logger.info(`[Orchestrator] Starting tariff fetch for ${today}`);

        try {
            const tariffs = await wbFetcher.fetchTariffs(today);
            await tariffsRepository.upsertTariffs(tariffs);

            logger.info(`[Orchestrator] Successfully processed ${tariffs.length} tariffs`);
        } catch (error) {
            logger.error(`[Orchestrator] Failed: ${error instanceof Error ? error.message : String(error)}`);
            throw error;
        }
    }
}

export const tariffsOrchestrator = new TariffsOrchestrator();