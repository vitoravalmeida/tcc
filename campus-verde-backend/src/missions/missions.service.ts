
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Mission } from './entities/mission.entity';
import { CreateMissionDto } from './dto/create-mission.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { CampaignsService } from '../campaigns/campaigns.service';
import { CampaignStatus } from '../campaigns/enums/campaign-status.enum';
import { PaginationDto } from '../common/dto/pagination.dto';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/user-role.enum';

export type PaginatedMissions = {
    data: Mission[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

@Injectable()
export class MissionsService {
    constructor(
        @InjectRepository(Mission)
        private readonly missionsRepository: Repository<Mission>,
        private readonly campaignsService: CampaignsService,

        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
    ) { }

    async create(campaignId: string, dto: CreateMissionDto, userId: string): Promise<Mission> {
        await this.campaignsService.findOwnedCampaign(campaignId, userId);


        const mission = this.missionsRepository.create({
            ...dto,
            campaignId,
        });

        return await this.missionsRepository.save(mission);
    }

    async listAllByCampaignActive(campaignId: string, pagination: PaginationDto): Promise<PaginatedMissions> {
        const campaign = await this.campaignsService.findById(campaignId);

        if (campaign.status !== CampaignStatus.ACTIVE) {
            throw new NotFoundException('Campaign is not active');
        }

        return await this.paginateMissions(campaignId, pagination);
    }

    async findByCampaign( campaignId: string, userId: string, pagination: PaginationDto, ): Promise<PaginatedMissions> {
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

        return await this.paginateMissions(campaignId, pagination);
    }

    async findById(id: string, userId: string): Promise<Mission> {
        const mission = await this.missionsRepository.findOne({
            where: { id },
        });

        if (!mission) {
            throw new NotFoundException('Mission not found');
        }

        await this.campaignsService.findOwnedCampaign(mission.campaignId, userId);

        return mission;
    }

    async update(id: string, dto: UpdateMissionDto, userId: string): Promise<Mission> {
        const mission = await this.findById(id, userId);

        Object.assign(mission, dto);

        return await this.missionsRepository.save(mission);
    }

    async delete(id: string, userId: string): Promise<void> {
        const mission = await this.findById(id, userId);

        await this.missionsRepository.remove(mission);
    }

    private async paginateMissions(campaignId: string, pagination: PaginationDto): Promise<PaginatedMissions> {
        const { page, limit } = pagination;

        const [data, total] = await this.missionsRepository.findAndCount({
            where: { campaignId },
            order: { createdAt: 'ASC', id: 'ASC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
}
