
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { CampaignsService } from '../campaigns/campaigns.service';
import { Campaign } from '../campaigns/entities/campaign.entity';
import { CampaignStatus } from '../campaigns/enums/campaign-status.enum';
import { UsersService } from '../users/users.service';
import { CampaignsParticipant } from './entities/campaigns-participant.entity';
import { CampaignParticipantStatus } from './enums/campaign-participant.enum';
import { CampaignParticipantMapper } from './mappers/campaign-participants.mapper';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Submission } from '../submissions/entities/submission.entity';

@Injectable()
export class CampaignsParticipantService {
    constructor(
        @InjectRepository(CampaignsParticipant)
        private readonly participantsRepository: Repository<CampaignsParticipant>,
        private readonly campaignsService: CampaignsService,
        private readonly usersService: UsersService,
    ) { }

    async joinCampaign( campaignId: string, userId: string, ): Promise<CampaignsParticipant> {
        const campaign = await this.campaignsService.findById(campaignId);

        this.validateCampaignAvailability(campaign);

        const existing = await this.participantsRepository.findOne({
            where: { campaignId, userId },
        });

        if (existing) {
            if (existing.status === CampaignParticipantStatus.ACTIVE) {
                throw new ConflictException(
                    'User already participates in this campaign',
                );
            }

            if (existing.status === CampaignParticipantStatus.INACTIVE) {
                throw new ForbiddenException(
                    'User has been permanently removed from this campaign',
                );
            }

            if (existing.status === CampaignParticipantStatus.LEFT) {
                existing.status = CampaignParticipantStatus.ACTIVE;

                return await this.participantsRepository.save(existing);
            }
        }

        const participant = this.participantsRepository.create({
            campaignId,
            userId,
            status: CampaignParticipantStatus.ACTIVE,
        });

        return await this.participantsRepository.save(participant);
    }

    async isParticipant(campaignId: string, userId: string,): Promise<boolean> {
        return this.participantsRepository.exists({
            where: {
                campaignId,
                userId,
                status: CampaignParticipantStatus.ACTIVE,
            },
        });
    }

    async findMyParticipations(userId: string, pagination: PaginationDto) {
        const { page, limit } = pagination;

        const [participations, total] = await this.participantsRepository.findAndCount({
            where: { userId, status: CampaignParticipantStatus.ACTIVE },
            relations: { user: true, campaign: true },
            order: { joinedAt: 'DESC', id: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data: CampaignParticipantMapper.toResponseList(participations),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findCampaignParticipants(campaignId: string, pagination: PaginationDto) {
        await this.campaignsService.findById(campaignId);

        const { page, limit } = pagination;

        const [participants, total] = await this.participantsRepository.findAndCount({
            where: { campaignId, status: CampaignParticipantStatus.ACTIVE },
            relations: { user: true, campaign: true },
            order: { joinedAt: 'DESC', id: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data: CampaignParticipantMapper.toResponseList(participants),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async addParticipantByEmail(campaignId: string, email: string, ownerId: string): Promise<CampaignsParticipant> {
        const campaign = await this.campaignsService.findOwnedCampaign(campaignId, ownerId);

        this.validateCampaignAvailability(campaign);

        const user = await this.usersService.findByEmail(email);

        if (!user) {
            throw new NotFoundException('User not found');
        }

        await this.checkExistingParticipation(campaignId, user.id);

        const participant = this.participantsRepository.create({
            campaignId,
            userId: user.id,
            status: CampaignParticipantStatus.ACTIVE,
        });

        return await this.participantsRepository.save(participant);
    }

    async removeParticipant(campaignId: string, userId: string, ownerId: string): Promise<void> {
        await this.campaignsService.findOwnedCampaign(campaignId, ownerId);

        const participant = await this.findActiveParticipation(campaignId, userId);

        participant.status = CampaignParticipantStatus.INACTIVE;

        await this.participantsRepository.save(participant);
    }

    async leaveCampaign(campaignId: string, userId: string): Promise<void> {
        const participant = await this.findActiveParticipation(
            campaignId,
            userId,
        );

        participant.status = CampaignParticipantStatus.LEFT;

        await this.participantsRepository.save(participant);
    }

    async countParticipants(campaignId: string): Promise<number> {
        return this.participantsRepository.count({
            where: {
                campaignId,
                status: CampaignParticipantStatus.ACTIVE,
            },
        });
    }

    private async findActiveParticipation(campaignId: string, userId: string): Promise<CampaignsParticipant> {
        const participant = await this.participantsRepository.findOne({
            where: { campaignId, userId, status: CampaignParticipantStatus.ACTIVE },
        });

        if (!participant) {
            throw new NotFoundException('Active participation not found');
        }

        return participant;
    }

    private async checkExistingParticipation(campaignId: string, userId: string): Promise<void> {
        const existing = await this.participantsRepository.findOne({
            where: { campaignId, userId },
        });

        if (existing?.status === CampaignParticipantStatus.ACTIVE) {
            throw new ConflictException('User already participates in this campaign');
        }

        if (existing?.status === CampaignParticipantStatus.INACTIVE) {
            throw new ForbiddenException('User has been permanently removed from this campaign');
        }
    }

    private validateCampaignAvailability(campaign: Campaign): void {
        if (campaign.status !== CampaignStatus.ACTIVE) {
            throw new BadRequestException('Only active campaigns accept participants');
        }

        const now = new Date();

        if (now < campaign.startDate || now > campaign.endDate) {
            throw new BadRequestException('Campaign is outside its participation period');
        }
    }
}
