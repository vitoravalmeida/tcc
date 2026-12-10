
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Submission } from './entities/submission.entity';
import { SubmissionStatus } from './enums/submission-status.enum';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { ReviewSubmissionDto } from './dto/review-submission.dto';
import { Mission } from '../missions/entities/mission.entity';
import { CampaignsParticipant } from '../campaigns-participant/entities/campaigns-participant.entity';
import { CampaignParticipantStatus } from '../campaigns-participant/enums/campaign-participant.enum';
import { CampaignsService } from '../campaigns/campaigns.service';
import { CampaignStatus } from '../campaigns/enums/campaign-status.enum';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResponse } from '../common/interfaces/paginated-response.interface';
import { SubmissionMapper } from './mappers/submission.mapper';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/user-role.enum';
import { getLocalFileUrl, removeLocalFile } from '../common/uploads/multer.config';

export type SubmissionResponse = ReturnType<typeof SubmissionMapper.toResponse>;

@Injectable()
export class SubmissionsService {
    constructor(
        @InjectRepository(Submission)
        private readonly submissionsRepository: Repository<Submission>,
        @InjectRepository(Mission)
        private readonly missionsRepository: Repository<Mission>,
        @InjectRepository(CampaignsParticipant)
        private readonly participantsRepository: Repository<CampaignsParticipant>,
        private readonly campaignsService: CampaignsService,
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
    ) { }

    async create(
        dto: CreateSubmissionDto,
        userId: string,
        file: Express.Multer.File,
    ): Promise<SubmissionResponse> {
        if (!file) {
            throw new BadRequestException('Mission evidence is required');
        }

        try {
            const mission = await this.missionsRepository.findOne({
                where: { id: dto.missionId },
            });

            if (!mission) {
                throw new NotFoundException('Mission not found');
            }

            const campaign = await this.campaignsService.findById(mission.campaignId);

            if (campaign.status !== CampaignStatus.ACTIVE) {
                throw new BadRequestException('Campaign is not active');
            }

            const participant = await this.participantsRepository.findOne({
                where: {
                    campaignId: mission.campaignId,
                    userId,
                    status: CampaignParticipantStatus.ACTIVE,
                },
            });

            if (!participant) {
                throw new ForbiddenException('You must be an active participant to submit a mission');
            }

            const existingSubmission = await this.submissionsRepository.findOne({
                where: {
                    userId,
                    missionId: mission.id,
                    status: In([SubmissionStatus.PENDING, SubmissionStatus.APPROVED]),
                },
            });

            if (existingSubmission) {
                throw new ConflictException('You already have a pending or approved submission for this mission');
            }

            const evidenceFilePath = getLocalFileUrl('submissions', file);

            const submission = this.submissionsRepository.create({
                userId,
                missionId: mission.id,
                evidenceUrl: evidenceFilePath,
                participantComment: dto.participantComment?.trim() || null,
                status: SubmissionStatus.PENDING,
                pointsAwarded: 0,
            });

            const savedSubmission = await this.submissionsRepository.save(submission);
            savedSubmission.mission = mission;

            return SubmissionMapper.toResponse(savedSubmission);
        } catch (error) {
            await removeLocalFile(file);
            throw error;
        }
    }

    async findMySubmissions(userId: string, pagination: PaginationDto): Promise<PaginatedResponse<SubmissionResponse>> {
        const { page, limit } = pagination;

        const [submissions, total] = await this.submissionsRepository.findAndCount({
            where: { userId },
            relations: { mission: true },
            order: { createdAt: 'DESC', id: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data: SubmissionMapper.toResponseList(submissions),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findByCampaign( campaignId: string, userId: string, pagination: PaginationDto, ): Promise<PaginatedResponse<SubmissionResponse>> {
        const user = await this.usersRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (user.role === UserRole.PLATFORM_ADMIN) {
            await this.campaignsService.findById(campaignId);
        } else {
            await this.campaignsService.findOwnedCampaign(
                campaignId,
                userId,
            );
        }

        const { page, limit } = pagination;

        const [submissions, total] = await this.submissionsRepository.findAndCount({
            where: { mission: { campaignId } },
            relations: { mission: true, user: true },
            order: { createdAt: 'DESC', id: 'DESC' },
            select: {
                id: true,
                userId: true,
                missionId: true,
                evidenceUrl: true,
                status: true,
                pointsAwarded: true,
                participantComment: true,
                reviewComment: true,
                reviewedById: true,
                reviewedAt: true,
                createdAt: true,
                updatedAt: true,
                user: {
                    id: true,
                    username: true,
                },
                mission: {
                    id: true,
                    title: true,
                    campaignId: true,
                },
            },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data: SubmissionMapper.toResponseList(submissions),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findById(id: string, userId: string): Promise<SubmissionResponse> {
        const submission = await this.submissionsRepository.findOne({
            where: { id },
            relations: { mission: true, user: true },
            select: {
                user: {
                    id: true,
                    username: true,
                },
            },
        });

        if (!submission) {
            throw new NotFoundException('Submission not found');
        }

        if (submission.userId !== userId) {
            await this.campaignsService.findOwnedCampaign(submission.mission.campaignId, userId);
        }

        return SubmissionMapper.toResponse(submission);
    }

    async review(id: string, dto: ReviewSubmissionDto, userId: string): Promise<SubmissionResponse> {
        const submission = await this.submissionsRepository.findOne({
            where: { id },
            relations: { mission: true, user: true },
            select: {
                user: {
                    id: true,
                    username: true,
                },
            },
        });

        if (!submission) {
            throw new NotFoundException('Submission not found');
        }

        if (submission.userId === userId) {
            throw new ForbiddenException('You cannot review your own submission');
        }

        await this.campaignsService.findOwnedCampaign(submission.mission.campaignId, userId);

        if (submission.status !== SubmissionStatus.PENDING) {
            throw new ConflictException('Only pending submissions can be reviewed');
        }

        if (dto.status !== SubmissionStatus.APPROVED && dto.status !== SubmissionStatus.REJECTED) {
            throw new BadRequestException('Status must be APPROVED or REJECTED');
        }

        submission.status = dto.status;
        submission.pointsAwarded = dto.status === SubmissionStatus.APPROVED ? submission.mission.points : 0;
        submission.reviewedById = userId;
        submission.reviewComment = dto.reviewComment?.trim() || null;
        submission.reviewedAt = new Date();

        const savedSubmission = await this.submissionsRepository.save(submission);

        return SubmissionMapper.toResponse(savedSubmission);
    }
}
