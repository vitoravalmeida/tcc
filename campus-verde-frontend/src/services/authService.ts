
import { api } from "./api";

import type { AuthUser } from "../components/Context/AuthContext";
import type { RegistrationStatusResponse } from "../types/RegistrationStatusResponse";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export async function login( credentials: LoginCredentials ): Promise<void> {
  await api.post("/auth/login", credentials);
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}

export async function getCurrentUser(accessToken: string) {
  const response = await api.get("/auth/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
}



export interface RegisterCredentials {
  name: string;
  username: string;
  email: string;
  course: string;
  password: string;
}

export interface RegisterResponse {
    user: {
        id: string;
    };
    message: string;
}

export async function register(
  credentials: RegisterCredentials
): Promise<RegisterResponse> {
  const response = await api.post<RegisterResponse>(
    "/auth/register",
    credentials
  );

  return response.data;
}



export interface VerifyEmailCredentials {
  email: string;
  code: string;
}

export async function verifyEmail(
  credentials: VerifyEmailCredentials
): Promise<void> {
  await api.post("/auth/verify-email", credentials);
}

export async function resendActivationCode(
    email: string,
): Promise<void> {
    await api.post("/auth/resend-activation-code", {
        email,
    });
}



export async function restoreSession(): Promise<AuthUser> {
    const response = await api.get<AuthUser>("/auth/me");

    return response.data;
}

export async function getRegistrationStatus( userId: string, ): Promise<RegistrationStatusResponse> {
    const response = await api.get<RegistrationStatusResponse>(
        `/auth/registration-status/${userId}`
    );

    return response.data;
}


