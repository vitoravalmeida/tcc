
import { api } from "./api";

import type { ChangePasswordData } from "../types/ChangePassword";
import type { ChangeEmailData } from "../types/ChangeEmail";

export interface UserProfile {
    id: string;
    name: string;
    username: string;
    email: string;
    course: string | null;
    avatarUrl: string | null;
}

export interface UpdateProfileData {
    name: string;
    username: string;
    course?: string;
    avatarUrl?: string | null;
}

export async function getMyProfile(): Promise<UserProfile> {
    const response = await api.get<UserProfile>("/users/me");

    return response.data;
}

export async function updateMyProfile(
    formData: FormData
): Promise<UserProfile> {
    const response = await api.patch<UserProfile>(
        "/users/me",
        formData
    );

    return response.data;
}


export async function changePassword(
    data: ChangePasswordData
): Promise<void> {
    await api.patch("/users/me/password", data);
}

export async function changeEmail(
    data: ChangeEmailData
): Promise<void> {
    await api.patch("/users/me/email", data);
}