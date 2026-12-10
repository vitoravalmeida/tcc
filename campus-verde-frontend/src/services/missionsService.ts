
import { api } from "./api";
import type { Mission } from "../types/Mission";
import type { MissionFormData } from "../components/campaigns/MissionForm";

export const MISSIONS_PER_PAGE = 6;

export interface PaginatedMissionsResponse {
    data: Mission[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export async function getCampaignMissions( campaignId: string, page: number = 1, limit: number = MISSIONS_PER_PAGE ): Promise<PaginatedMissionsResponse> {
    const response = await api.get<PaginatedMissionsResponse>(
        `/missions/campaign/${campaignId}`,
        {
            params: {
                page,
                limit,
            },
        }
    );

    return response.data;
}

export async function createMission( campaignId: string, data: MissionFormData ): Promise<Mission> {
    const response = await api.post<Mission>(
        `/missions/campaign/${campaignId}`,
        data
    );

    return response.data;
}



export async function getActiveCampaignMissions(
    campaignId: string,
    page = 1,
    limit = MISSIONS_PER_PAGE
): Promise<PaginatedMissionsResponse> {
    const response = await api.get<PaginatedMissionsResponse>(
        `/missions/campaign/${campaignId}/active`,
        {
            params: { page, limit },
        }
    );

    return response.data;
}

export async function updateMission( missionId: string, data: MissionFormData ): Promise<Mission> {
    const response = await api.patch<Mission>(
        `/missions/${missionId}`,
        data
    );

    return response.data;
}
