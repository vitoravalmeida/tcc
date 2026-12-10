import type { SubmissionParticipant } from "../types/SubmissionParticipant";
import type { SubmissionResponse } from "../types/SubmissionResponse";
import { api } from "./api";
import type { SubmissionReview } from "../types/SubmissionReview";



export async function createSubmission( formData: FormData ): Promise<SubmissionParticipant> {
    const response = await api.post<SubmissionParticipant>(
        "/submissions",
        formData
    );

    return response.data;
}

export interface PaginatedSubmissionsResponse {
    data: SubmissionResponse[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export async function getMySubmissions(
    page: number = 1,
    limit: number = 20
): Promise<PaginatedSubmissionsResponse> {
    const response = await api.get<PaginatedSubmissionsResponse>(
        "/submissions/me",
        {
            params: { page, limit },
        }
    );

    return response.data;
}


export async function getSubmissionsByCampaign(
    campaignId: string,
    page: number = 1,
    limit: number = 9
): Promise<PaginatedSubmissionsResponse> {
    const response = await api.get<PaginatedSubmissionsResponse>(
        `/submissions/campaign/${campaignId}`,
        {
            params: { page, limit },
        }
    );

    return response.data;
}

export async function reviewSubmission(
    submissionId: string,
    review: SubmissionReview
): Promise<SubmissionResponse> {
    const response = await api.patch<SubmissionResponse>(
        `/submissions/${submissionId}/review`,
        review
    );

    return response.data;
}