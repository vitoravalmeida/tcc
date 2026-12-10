import { Submission } from '../entities/submission.entity';

export class SubmissionMapper {
    static toResponse(submission: Submission) {
        return {
            id: submission.id,
            userId: submission.userId,
            missionId: submission.missionId,
            missionTitle: submission.mission?.title,
            username: submission.user?.username,
            evidenceUrl: submission.evidenceUrl,
            status: submission.status,
            participantComment: submission.participantComment,
            pointsAwarded: submission.pointsAwarded,
            reviewComment: submission.reviewComment,
            reviewedById: submission.reviewedById,
            reviewedAt: submission.reviewedAt,
            createdAt: submission.createdAt,
            updatedAt: submission.updatedAt,
        };
    }

    static toResponseList(submissions: Submission[]) {
        return submissions.map(submission => this.toResponse(submission));
    }
}