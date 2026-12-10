
import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';

import { Campaign } from './entities/campaign.entity';
import { User } from '../users/entities/user.entity';
import { CampaignsParticipant } from '../campaigns-participant/entities/campaigns-participant.entity';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { CampaignStatus } from './enums/campaign-status.enum';
import { UserRole } from '../users/enums/user-role.enum';
import { PaginationDto } from '../common/dto/pagination.dto';
import { getLocalFileUrl, removeStoredFile } from '../common/uploads/multer.config';
import { CampaignParticipantStatus } from '../campaigns-participant/enums/campaign-participant.enum';
import { Submission } from '../submissions/entities/submission.entity';
import { Mission } from '../missions/entities/mission.entity';
import { In } from 'typeorm';
import { SearchCampaignsDto } from './dto/search-campaigns.dto';

@Injectable()
export class CampaignsService {
    constructor(
        @InjectRepository(Campaign)
        private readonly campaignsRepository: Repository<Campaign>,
        @InjectRepository(CampaignsParticipant)
        private readonly campaignsParticipant: Repository<CampaignsParticipant>,
        @InjectRepository(Mission)
        private readonly missionsRepository: Repository<Mission>,

        @InjectRepository(Submission)
        private readonly submissionsRepository: Repository<Submission>,

        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }


    async create(dto: CreateCampaignDto, userId: string, file?: Express.Multer.File,): Promise<Campaign> {


        if (!file) {
            throw new BadRequestException('Campaign image is required');
        }

        const startDate = new Date(dto.startDate);
        const endDate = new Date(dto.endDate);


        if (endDate <= startDate) {
            throw new BadRequestException(
                'End date must be after start date'
            );
        }

        const photoFilePath = getLocalFileUrl('campaigns', file);


        const campaign = this.campaignsRepository.create({
            ...dto,
            photoFile: photoFilePath,
            createdById: userId,
            startDate,
            endDate,
        });

        return await this.campaignsRepository.save(campaign);
    }



    async findAllCampagnActives(pagination: PaginationDto, search?: string,) {
        const { page, limit } = pagination;

        const term = search?.trim();

        const [campaigns, total] = await this.campaignsRepository.findAndCount({
            where: term
                ? [
                    {
                        status: CampaignStatus.ACTIVE,
                        title: ILike(`%${term}%`),
                    },
                    {
                        status: CampaignStatus.ACTIVE,
                        description: ILike(`%${term}%`),
                    },
                ]
                : {
                    status: CampaignStatus.ACTIVE,
                },

            order: { createdAt: 'DESC', id: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        const campaignsWithCount = await Promise.all(
            campaigns.map(async (campaign) => ({
                ...campaign,
                participantsCount: await this.countParticipants(campaign.id),
            })),
        );

        return {
            data: campaignsWithCount,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }



    async findMyCampaigns(userId: string, pagination: PaginationDto) {
        const { page, limit } = pagination;

        const [campaigns, total] = await this.campaignsRepository.findAndCount({
            where: { createdById: userId },
            order: { createdAt: 'DESC', id: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        const campaignsWithCount = await Promise.all(
            campaigns.map(async (campaign) => ({
                ...campaign,
                participantsCount: await this.countParticipants(campaign.id),
            })),
        );

        return {
            data: campaignsWithCount,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }


    async findById(id: string): Promise<Campaign> {
        const campaign = await this.campaignsRepository.findOne({
            where: { id },
        });

        if (!campaign) {
            throw new NotFoundException('Campaign not found');
        }

        return campaign;
    }

    async findDetailsById(id: string,): Promise<Campaign & { participantsCount: number }> {
        const campaign = await this.findById(id);

        return {
            ...campaign,
            participantsCount: await this.countParticipants(id),
        };
    }


    async update(id: string, dto: UpdateCampaignDto, userId: string, file?: Express.Multer.File,): Promise<Campaign> {
        const campaign = await this.findOwnedCampaign(id, userId);

        Object.assign(campaign, dto);

        if (dto.startDate !== undefined) {
            campaign.startDate = new Date(dto.startDate);
        }

        if (dto.endDate !== undefined) {
            campaign.endDate = new Date(dto.endDate);
        }

        if (campaign.endDate <= campaign.startDate) {
            throw new BadRequestException(
                'End date must be after start date'
            );
        }

        if (file) {
            campaign.photoFile = getLocalFileUrl('campaigns', file);
        }

        return await this.campaignsRepository.save(campaign);
    }







    async activateCampaign(id: string, userId: string): Promise<Campaign> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const isAdmin = user.role === UserRole.PLATFORM_ADMIN;

        const campaign = isAdmin
            ? await this.findById(id)
            : await this.findOwnedCampaign(id, userId);

        if (isAdmin && campaign.status !== CampaignStatus.INACTIVE) {
            throw new BadRequestException(
                'Only inactive campaigns can be reactivated by administrators'
            );
        }

        if (!isAdmin && campaign.status !== CampaignStatus.FINISHED) {
            throw new BadRequestException(
                'Only finished campaigns can be reactivated'
            );
        }

        campaign.status = CampaignStatus.ACTIVE;

        return await this.campaignsRepository.save(campaign);
    }





    async finishCampaign(id: string, userId: string): Promise<Campaign> {
        const campaign = await this.findOwnedCampaign(id, userId);

        if (campaign.status !== CampaignStatus.ACTIVE) {
            throw new BadRequestException('Only active campaigns can be finished');
        }

        campaign.status = CampaignStatus.FINISHED;

        return await this.campaignsRepository.save(campaign);
    }

    async deleteCampaign(id: string, userId: string): Promise<void> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const campaign = user.role === UserRole.PLATFORM_ADMIN
            ? await this.findById(id)
            : await this.findOwnedCampaign(id, userId);

        const missions = await this.missionsRepository.find({
            where: { campaignId: id },
            select: { id: true },
        });

        const missionIds = missions.map((mission) => mission.id);

        const submissions = missionIds.length > 0
            ? await this.submissionsRepository.find({
                where: { missionId: In(missionIds) },
                select: { evidenceUrl: true },
            })
            : [];

        await this.campaignsRepository.remove(campaign)

        const filesToRemove = [
            campaign.photoFile,
            ...submissions.map((submission) => submission.evidenceUrl),
        ].filter((file): file is string => Boolean(file));

        for (const file of filesToRemove) {
            try {
                await removeStoredFile(file);
            } catch (error) {
                console.error("Error removing stored file:", file, error);
            }
        }
    }


    async findOwnedCampaign(id: string, userId: string): Promise<Campaign> {
        const campaign = await this.campaignsRepository.findOne({
            where: { id, createdById: userId },
        });

        if (!campaign) {
            throw new NotFoundException('Campaign not found or access denied');
        }

        return campaign;
    }


    private async countParticipants(campaignId: string): Promise<number> {
        return this.campaignsParticipant.count({
            where: {
                campaignId,
                status: CampaignParticipantStatus.ACTIVE,
            },
        });
    }



    async deactivateCampaign(id: string): Promise<Campaign> {
        const campaign = await this.findById(id);

        if (campaign.status !== CampaignStatus.ACTIVE) {
            throw new BadRequestException('Only active campaigns can be deactivated');
        }

        campaign.status = CampaignStatus.INACTIVE;

        return await this.campaignsRepository.save(campaign);
    }

    async searchCampaigns(filters: SearchCampaignsDto, userId?: string,) {
        const {
            page,
            limit,
            search,
            theme,
            scope = 'active',
            order = 'default',
        } = filters;

        const query = this.campaignsRepository
            .createQueryBuilder('campaign');


        if (scope === 'created') {
            if (!userId) {
                throw new UnauthorizedException('Authentication required');
            }

            query.where('campaign.createdById = :userId', { userId });

        } else if (scope === 'joined') {
            if (!userId) {
                throw new UnauthorizedException('Authentication required');
            }

            query
                .innerJoin(
                    CampaignsParticipant,
                    'participation',
                    'participation.campaignId = campaign.id',
                )
                .where('participation.userId = :userId', { userId })
                .andWhere('participation.status = :participantStatus', {
                    participantStatus: CampaignParticipantStatus.ACTIVE,
                });

        } else {
            query.where('campaign.status = :status', {
                status: CampaignStatus.ACTIVE,
            });
        }

        // Pesquisa por título ou descrição
        if (search?.trim()) {
            query.andWhere(
                '(campaign.title ILIKE :search OR campaign.description ILIKE :search)',
                { search: `%${search.trim()}%` },
            );
        }

        // Filtro por tema
        if (theme && theme !== 'all') {
            query.andWhere('campaign.theme = :theme', { theme });
        }

        // Ordenação
        if (order === 'alphabetical') {
            query.orderBy('campaign.title', 'ASC');

        } else if (order === 'participants') {
            query
                .addSelect(
                    `(SELECT COUNT(*)
                  FROM campaigns_participants cp
                  WHERE cp.campaign_id = campaign.id
                  AND cp.status = :activeParticipantStatus)`,
                    'participants_sort',
                )
                .setParameter(
                    'activeParticipantStatus',
                    CampaignParticipantStatus.ACTIVE,
                )
                .orderBy('participants_sort', 'DESC');

        } else if (scope === 'joined') {
            query.orderBy('participation.joinedAt', 'DESC');

        } else {
            query.orderBy('campaign.createdAt', 'DESC');
        }

        query
            .addOrderBy('campaign.id', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);

        const [campaigns, total] = await query.getManyAndCount();

        const data = await Promise.all(
            campaigns.map(async (campaign) => ({
                ...campaign,
                participantsCount: await this.countParticipants(campaign.id),
            })),
        );

        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }


}
