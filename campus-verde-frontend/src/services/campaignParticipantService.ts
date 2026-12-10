
import { api } from "./api";

import type { Participant } from "../types/Participant";

import type {
  CampaignFromApi,
  PaginatedCampaignsResponse,
} from "./campaignService";

export const CAMPAIGN_PARTICIPANTS_PER_PAGE = 9;

interface CampaignParticipation {
  id: string;
  userId: string;
  campaignId: string;
  status: string;
  joinedAt: string;
  campaign: CampaignFromApi;
}

interface PaginatedParticipationsResponse {
  data: CampaignParticipation[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function getMyParticipations( page: number = 1, limit: number = CAMPAIGN_PARTICIPANTS_PER_PAGE ): Promise<PaginatedCampaignsResponse> {
  const response = await api.get<PaginatedParticipationsResponse>(
    "/campaign-participants/me",
    {
      params: { page, limit },
    }
  );

  return {
    ...response.data,
    data: response.data.data.map(
      (participation) => participation.campaign
    ),
  };


}


export interface PaginatedParticipantsResponse {
    data: Participant[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export async function getCampaignParticipants(
    campaignId: string,
    page: number = 1,
    limit: number = 10
): Promise<PaginatedParticipantsResponse> {
    const response = await api.get<PaginatedParticipantsResponse>(
        `/campaign-participants/${campaignId}`,
        {
            params: { page, limit },
        }
    );

    return response.data;
}


export async function joinCampaign(campaignId: String): Promise<CampaignParticipation> {
    const response = await api.post<CampaignParticipation>(`/campaign-participants/${campaignId}/join`);

    return response.data;
}



export async function checkCampaignParticipation( campaignId: string ): Promise<boolean> {
    const response = await api.get<{ isParticipant: boolean }>(
        `/campaign-participants/${campaignId}/me/status`
    );

    return response.data.isParticipant;
}

export async function leaveCampaign( campaignId: string ): Promise<void> {
    await api.patch(
        `/campaign-participants/${campaignId}/leave`
    );
}

export async function removeCampaignParticipant(
    campaignId: string,
    userId: string
): Promise<void> {
    await api.patch(
        `/campaign-participants/${campaignId}/${userId}/remove`
    );
}

