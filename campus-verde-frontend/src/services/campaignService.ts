
import { api } from "./api";
import { CampaignStatus } from "../types/Campaign";
import type { SearchCampaignsFilters } from "../types/SearchCampaignsResponse";

export interface CampaignFromApi {
  id: string;
  createdById: string;
  title: string;
  description: string;
  theme: string;
  status: CampaignStatus;
  photoFile?: string | null;
  participantsCount?: number;
  isParticipating?: boolean;
}

export const CAMPAIGNS_PER_PAGE = 6;

export async function getCampaigns(): Promise<CampaignFromApi[]> {
  const response = await api.get<unknown>("/campaigns");

  console.log("Resposta da API:", response.data);

  const payload = response.data;

  const campaigns = Array.isArray(payload)
    ? payload
    : payload !== null && typeof payload === "object"
      ? (
          (payload as Record<string, unknown>).data ??
          (payload as Record<string, unknown>).items
        )
      : null;

  if (!Array.isArray(campaigns)) {
    throw new Error("Unexpected campaigns response format");
  }

  return campaigns as CampaignFromApi[];
}


export interface PaginatedCampaignsResponse {
  data: CampaignFromApi[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}


export async function getPaginatedCampaigns( page = 1, limit = CAMPAIGNS_PER_PAGE, search = "", ): Promise<PaginatedCampaignsResponse> {
    const response = await api.get<PaginatedCampaignsResponse>(
        "/campaigns",
        {
            params: {
                page,
                limit,
                ...(search.trim() && { search: search.trim() }),
            },
        },
    );

    return response.data;
}

export async function searchCampaigns( filters: SearchCampaignsFilters, ): Promise<PaginatedCampaignsResponse> {
    const {
        page = 1,
        limit = CAMPAIGNS_PER_PAGE,
        search = "",
        theme = "all",
        scope = "active",
        order = "default",
    } = filters;

    const response = await api.get<PaginatedCampaignsResponse>(
        "/campaigns/search",
        {
            params: {
                page,
                limit,
                scope,
                order,
                ...(search.trim() && {
                    search: search.trim(),
                }),
                ...(theme !== "all" && {
                    theme,
                }),
            },
        },
    );

    return response.data;
}

export async function createCampaign(formData: FormData) {
  const response = await api.post("/campaigns", formData);
  return response.data;
}


export async function getMyCampaigns( page: number = 1, limit: number = CAMPAIGNS_PER_PAGE ): Promise<PaginatedCampaignsResponse> {
  const response = await api.get<PaginatedCampaignsResponse>(
    "/campaigns/me",
    {
      params: {
        page,
        limit,
      },
    }
  );

  return response.data;
}


// update
export interface CampaignDetails extends CampaignFromApi {
    startDate: string;
    endDate: string;
    prizeDescription?: string | null;
}

export async function getCampaignById( id: string ): Promise<CampaignDetails> {
    const response = await api.get<CampaignDetails>(
        `/campaigns/${id}`
    );

    return response.data;
}

export async function updateCampaign( id: string, formData: FormData ) {
    const response = await api.patch(
        `/campaigns/${id}`,
        formData
    );

    return response.data;
}

export async function activateCampaign( id: string ): Promise<CampaignFromApi> {
    const response = await api.patch<CampaignFromApi>(
        `/campaigns/${id}/activate`
    );

    return response.data;
}

export async function finishCampaign( id: string ): Promise<CampaignFromApi> {
    const response = await api.patch<CampaignFromApi>(
        `/campaigns/${id}/finish`
    );

    return response.data;
}

export async function deleteCampaign(id: string): Promise<void> {
    await api.delete(`/campaigns/${id}`);
}



