import type { AdminCampaign } from "./AdminCampaign";

export interface PaginatedAdminCampaigns {
    data: AdminCampaign[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}