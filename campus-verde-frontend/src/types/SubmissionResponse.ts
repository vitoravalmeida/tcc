import { SubmissionStatus } from "../constants/SubmissionStatus";

export interface SubmissionResponse {
    id: string;
    userId: string;
    missionId: string;
    missionTitle?: string;
    username?: string;
    evidenceUrl: string;
    status: typeof SubmissionStatus[keyof typeof SubmissionStatus];
    pointsAwarded: number;
    participantComment: string | null;
    reviewComment: string | null;
}