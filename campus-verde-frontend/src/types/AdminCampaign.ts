export interface AdminCampaign {
    id: string;
    title: string;
    status: "ACTIVE" | "INACTIVE" | "FINISHED";
    createdById: string;
    createdByUsername: string;
}