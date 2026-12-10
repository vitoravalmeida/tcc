
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

import { CreateMissionDto } from './dto/create-mission.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { Mission } from './entities/mission.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MissionsService } from './missions.service';
import type { PaginatedMissions } from './missions.service';
import { PaginationDto } from '../common/dto/pagination.dto';

type AuthenticatedRequest = Request & {
    user: {
        id: string;
    };
};

@ApiTags('Missions')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Unauthorized' })
@Controller('missions')
@UseGuards(JwtAuthGuard)
export class MissionsController {
    constructor(
        private readonly missionsService: MissionsService,
    ) { }

    @Post('campaign/:campaignId')
    @ApiOperation({ summary: 'Create a mission' })
    @ApiResponse({ status: 201, description: 'Mission created successfully' })
    @ApiResponse({ status: 400, description: 'Invalid mission data' })
    @ApiResponse({ status: 404, description: 'Campaign not found or access denied' })
    async create(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Body() dto: CreateMissionDto, @Req() req: AuthenticatedRequest): Promise<Mission> {
        return await this.missionsService.create(campaignId, dto, req.user.id);
    }

    @Get('campaign/:campaignId/active')
    @ApiOperation({ summary: 'List missions from an active campaign' })
    @ApiResponse({ status: 200, description: 'Missions retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Campaign not found or not active' })
    async listAllByCampaignActive(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Query() pagination: PaginationDto): Promise<PaginatedMissions> {
        return await this.missionsService.listAllByCampaignActive(campaignId, pagination);
    }

    @Get('campaign/:campaignId')
    @ApiOperation({ summary: 'List all missions from my campaign' })
    @ApiResponse({ status: 200, description: 'Missions retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Campaign not found or access denied' })
    async findByCampaign(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Query() pagination: PaginationDto, @Req() req: AuthenticatedRequest): Promise<PaginatedMissions> {
        return await this.missionsService.findByCampaign(campaignId, req.user.id, pagination);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Find mission by ID' })
    @ApiResponse({ status: 200, description: 'Mission found successfully' })
    @ApiResponse({ status: 404, description: 'Mission not found or access denied' })
    async findById(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest): Promise<Mission> {
        return await this.missionsService.findById(id, req.user.id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update mission' })
    @ApiResponse({ status: 200, description: 'Mission updated successfully' })
    @ApiResponse({ status: 400, description: 'Invalid mission data' })
    @ApiResponse({ status: 404, description: 'Mission not found or access denied' })
    async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateMissionDto, @Req() req: AuthenticatedRequest): Promise<Mission> {
        return await this.missionsService.update(id, dto, req.user.id);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete mission' })
    @ApiResponse({ status: 204, description: 'Mission deleted successfully' })
    @ApiResponse({ status: 404, description: 'Mission not found or access denied' })
    async delete(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest): Promise<void> {
        await this.missionsService.delete(id, req.user.id);
    }
}
