
import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Submission } from '../submissions/entities/submission.entity';
import { SubmissionStatus } from '../submissions/enums/submission-status.enum';
import { Mission } from '../missions/entities/mission.entity';
import { CampaignsParticipant } from '../campaigns-participant/entities/campaigns-participant.entity';
import { CampaignParticipantStatus } from '../campaigns-participant/enums/campaign-participant.enum';
import { CampaignsService } from '../campaigns/campaigns.service';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class GamificationService {
    constructor(
        @InjectRepository(Submission)
        private readonly submissionsRepository: Repository<Submission>,
        @InjectRepository(Mission)
        private readonly missionsRepository: Repository<Mission>,
        @InjectRepository(CampaignsParticipant)
        private readonly participantsRepository: Repository<CampaignsParticipant>,
        private readonly campaignsService: CampaignsService,
    ) { }

    async getMyProgress(campaignId: string, userId: string) {
        await this.campaignsService.findById(campaignId);

        const participant = await this.participantsRepository.findOne({
            where: { campaignId, userId, status: CampaignParticipantStatus.ACTIVE },
        });

        if (!participant) {
            throw new ForbiddenException('You are not an active participant of this campaign');
        }

        const totalMissions = await this.missionsRepository.count({
            where: { campaignId },
        });

        const { completedMissions, totalPoints } = await this.calculateUserStats(campaignId, userId);

        return {
            campaignId,
            totalMissions,
            completedMissions,
            totalPoints,
            progress: totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0,
        };
    }

    async getRanking(campaignId: string, pagination: PaginationDto) {
        await this.campaignsService.findById(campaignId);

        const { page, limit } = pagination;

        const participants = await this.participantsRepository.find({
            where: { campaignId, status: CampaignParticipantStatus.ACTIVE },
            relations: { user: true },
            select: {
                userId: true,
                user: {
                    id: true,
                    username: true,
                    course: true,
                    avatarUrl:true,
                },
            },
        });

        const scoreMap = await this.calculateCampaignScores(campaignId);

        const ranking = this.buildRanking(participants, scoreMap);

        const total = ranking.length;

        const data = ranking.slice(
            (page - 1) * limit,
            page * limit,
        );

        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    private async calculateUserStats(campaignId: string, userId: string) {
        const result = await this.submissionsRepository
            .createQueryBuilder('submission')
            .innerJoin('submission.mission', 'mission')
            .select('COUNT(DISTINCT submission.missionId)', 'completedMissions')
            .addSelect('COALESCE(SUM(submission.pointsAwarded), 0)', 'totalPoints')
            .where('submission.userId = :userId', { userId })
            .andWhere('mission.campaignId = :campaignId', { campaignId })
            .andWhere('submission.status = :status', { status: SubmissionStatus.APPROVED })
            .getRawOne();

        return {
            completedMissions: Number(result?.completedMissions ?? 0),
            totalPoints: Number(result?.totalPoints ?? 0),
        };
    }


    private async calculateCampaignScores(campaignId: string): Promise<Map<string, number>> {
        const scores = await this.submissionsRepository
            .createQueryBuilder('submission')
            .innerJoin('submission.mission', 'mission')
            .select('submission.userId', 'userId')
            .addSelect('COALESCE(SUM(submission.pointsAwarded), 0)', 'totalPoints')
            .where('mission.campaignId = :campaignId', { campaignId })
            .andWhere('submission.status = :status', { status: SubmissionStatus.APPROVED })
            .groupBy('submission.userId')
            .getRawMany();

        return new Map(scores.map(score => [
            score.userId,
            Number(score.totalPoints),
        ]));
    }

    private buildRanking(participants: CampaignsParticipant[], scoreMap: Map<string, number>) {
        const ranking = participants
            .map(participant => ({
                userId: participant.userId,
                userUsername: participant.user.username,
                userCourse: participant.user.course,
                userAvatarUrl: participant.user.avatarUrl,
                totalPoints: scoreMap.get(participant.userId) ?? 0,
            }))
            .sort((a, b) => b.totalPoints - a.totalPoints || a.userId.localeCompare(b.userId));

        let position = 0;
        let previousPoints: number | null = null;

        return ranking.map((participant, index) => {
            if (participant.totalPoints !== previousPoints) {
                position = index + 1;
            }

            previousPoints = participant.totalPoints;

            return {
                position,
                ...participant,
            };
        });
    }
}
