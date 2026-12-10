import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../users/entities/user.entity';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResponse } from '../common/interfaces/paginated-response.interface';
import { UserAdminMapper } from './mappers/user-admin.mapper';
import { UserRole } from '../users/enums/user-role.enum';
import { Campaign } from '../campaigns/entities/campaign.entity';
import { CampaignsParticipant } from '../campaigns-participant/entities/campaigns-participant.entity';
import { CampaignStatus } from '../campaigns/enums/campaign-status.enum';

import * as bcrypt from 'bcrypt';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { SuspensionDuration } from './enum/suspension-duration.enum';
import { SuspendUserDto } from './dto/suspend-user.dto';
import { UserStatus } from '../users/enums/user-status.enum';

export type UserAdminResponse = ReturnType<typeof UserAdminMapper.toResponse>;

@Injectable()
export class PlatformAdminService {
    constructor(
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,

        @InjectRepository(Campaign)
        private readonly campaignRepository: Repository<Campaign>,

        @InjectRepository(CampaignsParticipant)
        private readonly campaignParticipantRepository: Repository<CampaignsParticipant>,
    ) { }

    async findAllUsers(pagination: PaginationDto): Promise<PaginatedResponse<UserAdminResponse>> {
        const { page, limit } = pagination;

        const [users, total] = await this.usersRepository.findAndCount({
            order: { createdAt: 'DESC', id: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });

        return {
            data: UserAdminMapper.toResponseList(users),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findUserById(id: string): Promise<UserAdminResponse> {
        const user = await this.usersRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return UserAdminMapper.toResponse(user);
    }

    async createUser(dto: CreateAdminUserDto): Promise<UserAdminResponse> {
        const existingUser = await this.usersRepository.findOne({
            where: [
                { email: dto.email },
                { username: dto.username },
            ],
        });

        if (existingUser) {
            throw new ConflictException('Email or username is already registered');
        }



        const role = dto.role ?? UserRole.USER;

        if (role === UserRole.USER && !dto.course) {
            throw new BadRequestException('Course is required for regular users');
        }

        const passwordHash = await bcrypt.hash(dto.password, 12);

        const user = this.usersRepository.create({
            name: dto.name,
            username: dto.username,
            email: dto.email,
            password_hash: passwordHash,
            course: role === UserRole.USER ? dto.course : null,
            role,
            status: 'ACTIVE',
        });

        const savedUser = await this.usersRepository.save(user);

        return UserAdminMapper.toResponse(savedUser);
    }

    async deleteUser(id: string, adminId: string): Promise<void> {
        if (id === adminId) {
            throw new ForbiddenException('You cannot delete your own account');
        }

        const user = await this.usersRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (user.role === UserRole.PLATFORM_ADMIN) {
            throw new ForbiddenException('Platform administrator accounts cannot be deleted through this endpoint');
        }

        await this.usersRepository.remove(user);
    }

    async suspendUser(id: string, adminId: string, dto: SuspendUserDto,): Promise<void> {
        if (id === adminId) {
            throw new ForbiddenException(
                'You cannot suspend your own account',
            );
        }

        const user = await this.usersRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (user.role === UserRole.PLATFORM_ADMIN) {
            throw new ForbiddenException(
                'Platform administrators cannot be suspended',
            );
        }

        if (user.status === 'SUSPENDED') {
            throw new ConflictException(
                'User is already suspended',
            );
        }

        const now = new Date();
        let suspendedUntil: Date | null = null;

        switch (dto.duration) {
            case SuspensionDuration.HOURS_24:
                suspendedUntil = new Date(
                    now.getTime() + 24 * 60 * 60 * 1000,
                );
                break;

            case SuspensionDuration.DAYS_7:
                suspendedUntil = new Date(
                    now.getTime() + 7 * 24 * 60 * 60 * 1000,
                );
                break;

            case SuspensionDuration.PERMANENT:
                suspendedUntil = null;
                break;
        }

        user.status = 'SUSPENDED';
        user.suspendedUntil = suspendedUntil;
        user.suspensionReason = dto.reason.trim();

        await this.usersRepository.save(user);
    }

    async getMetrics() {
        const [
            totalUsers,
            activeUsers,
            totalCampaigns,
            activeCampaigns,
            totalParticipations,
        ] = await Promise.all([
            this.usersRepository.count(),
            this.usersRepository.count({ where: { status: UserStatus.ACTIVE } }),
            this.campaignRepository.count(),
            this.campaignRepository.count({
                where: { status: CampaignStatus.ACTIVE },
            }),
            this.campaignParticipantRepository.count(),
        ]);

        return {
            totalUsers,
            activeUsers,
            totalCampaigns,
            activeCampaigns,
            totalParticipations,
        };
    }

    async findAllCampaigns(pagination: PaginationDto) {
        const { page, limit } = pagination;

        const [campaigns, total] =
            await this.campaignRepository.findAndCount({
                relations: { createdBy: true },
                order: { createdAt: 'DESC', id: 'DESC' },
                skip: (page - 1) * limit,
                take: limit,
            });

        return {
            data: campaigns.map((campaign) => ({
                id: campaign.id,
                title: campaign.title,
                status: campaign.status,
                createdById: campaign.createdById,
                createdByUsername: campaign.createdBy.username,
            })),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }


}