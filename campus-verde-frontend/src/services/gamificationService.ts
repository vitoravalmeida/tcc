import { api } from "./api";

import type { PaginatedRankingResponse } from "../types/Ranking";

export async function getCampaignRanking(
    campaignId: string,
    page: number = 1,
    limit: number = 10
): Promise<PaginatedRankingResponse> {
    const response = await api.get<PaginatedRankingResponse>(
        `/gamification/campaign/${campaignId}/ranking`,
        {
            params: { page, limit },
        }
    );

    return response.data;
}