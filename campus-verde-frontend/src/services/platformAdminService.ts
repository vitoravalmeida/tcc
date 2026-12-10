import type { AdminMetrics } from "../types/AdminMetrics";
import type { PaginatedAdminCampaigns } from "../types/PaginatedAdminCampaigns";
import { api } from "./api";

const MAX_PER_PAGE = 10;

export interface AdminUser {
    id: string;
    username: string;
    name: string;
    email: string;
    course?: string | null;
    avatarUrl?: string | null;
    role: string;
    status: string;
}

export interface PaginatedAdminUsersResponse {
    data: AdminUser[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export async function getAdminUsers(
    page: number = 1,
    limit: number = MAX_PER_PAGE
): Promise<PaginatedAdminUsersResponse> {
    const response = await api.get<PaginatedAdminUsersResponse>(
        "/platform-admin/users",
        {
            params: { page, limit },
        }
    );

    return response.data;
}

export type SuspensionDuration =
    | "24_HOURS"
    | "7_DAYS"
    | "PERMANENT";

export interface SuspendUserData {
    duration: SuspensionDuration;
    reason: string;
}

export async function suspendAdminUser(
    userId: string,
    data: SuspendUserData
): Promise<void> {
    await api.patch(
        `/platform-admin/users/${userId}/suspend`,
        data
    );
}


export interface CreateAdminUserData {
    name: string;
    username: string;
    email: string;
    password: string;
    course?: string;
    role: "USER" | "ADMIN";
}

export async function createAdminUser(
    data: CreateAdminUserData
): Promise<AdminUser> {
    const response = await api.post<AdminUser>(
        "/platform-admin/users",
        data
    );

    return response.data;
}

export async function getAdminMetrics(): Promise<AdminMetrics> {
    const response = await api.get<AdminMetrics>(
        "/platform-admin/metrics"
    );

    return response.data;
}

export async function getAdminCampaigns(
    page = 1,
    limit = MAX_PER_PAGE,
): Promise<PaginatedAdminCampaigns> {
    const response = await api.get<PaginatedAdminCampaigns>(
        "/platform-admin/campaigns",
        { params: { page, limit } },
    );

    return response.data;
}

export async function deactivateAdminCampaign(id: string): Promise<void> {
    await api.patch(`/platform-admin/campaigns/${id}/deactivate`);
}

export async function reactivateAdminCampaign(id: string): Promise<void> {
    await api.patch(`/platform-admin/campaigns/${id}/reactivate`);
}

export async function deleteAdminCampaign(id: string): Promise<void> {
    await api.delete(`/platform-admin/campaigns/${id}`);
}