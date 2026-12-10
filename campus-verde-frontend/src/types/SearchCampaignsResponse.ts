import type { CampaignOrder } from "./CampaignOrder";

export interface SearchCampaignsFilters {
    page?: number;
    limit?: number;
    search?: string;
    theme?: string;
    scope?: "active" | "created" | "joined";
    order?: CampaignOrder
}