import { SubmissionStatus } from "../constants/SubmissionStatus";

export interface SubmissionReview {
    status: | typeof SubmissionStatus.APPROVED | typeof SubmissionStatus.REJECTED;
    reviewComment?: string;
}