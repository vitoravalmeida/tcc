
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

import { CampaignsParticipantService } from './campaigns-participant.service';
import { CampaignsParticipant } from './entities/campaigns-participant.entity';
import { AddParticipantByEmailDto } from './dto/add-partipant-by-email.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaginationDto } from '../common/dto/pagination.dto';

type AuthenticatedRequest = Request & {
    user: {
        id: string;
    };
};

@ApiTags('Campaigns Participants')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Unauthorized' })
@Controller('campaign-participants')
@UseGuards(JwtAuthGuard)
export class CampaignsParticipantController {
    constructor(
        private readonly participantsService: CampaignsParticipantService,
    ) { }

    @Post(':campaignId/join')
    @ApiOperation({ summary: 'Join a campaign' })
    @ApiResponse({ status: 201, description: 'Successfully joined campaign' })
    @ApiResponse({ status: 400, description: 'Campaign is not available for participation' })
    @ApiResponse({ status: 403, description: 'User has been permanently removed from this campaign' })
    @ApiResponse({ status: 404, description: 'Campaign not found' })
    @ApiResponse({ status: 409, description: 'User already participates in this campaign' })
    async joinCampaign(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Req() req: AuthenticatedRequest): Promise<CampaignsParticipant> {
        return await this.participantsService.joinCampaign(campaignId, req.user.id);
    }

    @Get(':campaignId/me/status')
    @ApiOperation({ summary: 'Check authenticated user campaign participation' })
    @ApiResponse({ status: 200, description: 'Participation status retrieved successfully' })
    async checkMyParticipation(
        @Param('campaignId', ParseUUIDPipe) campaignId: string,
        @Req() req: AuthenticatedRequest,
    ): Promise<{ isParticipant: boolean }> {
        return {
            isParticipant: await this.participantsService.isParticipant(
                campaignId,
                req.user.id,
            ),
        };
    }

    @Post(':campaignId/add-by-email')
    @ApiOperation({ summary: 'Add participant to campaign by email' })
    @ApiResponse({ status: 201, description: 'Participant added successfully' })
    @ApiResponse({ status: 400, description: 'Invalid data or campaign unavailable' })
    @ApiResponse({ status: 403, description: 'Forbidden access or permanently removed participant' })
    @ApiResponse({ status: 404, description: 'Campaign or user not found' })
    @ApiResponse({ status: 409, description: 'User already participates in this campaign' })
    async addParticipantByEmail(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Body() dto: AddParticipantByEmailDto, @Req() req: AuthenticatedRequest): Promise<CampaignsParticipant> {
        return await this.participantsService.addParticipantByEmail(campaignId, dto.email, req.user.id);
    }

    @Get('me')
    @ApiOperation({ summary: 'List my campaign participations' })
    @ApiResponse({ status: 200, description: 'Participations retrieved successfully' })
    @ApiResponse({ status: 404, description: 'No participations found' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async findMyParticipations(@Req() req: AuthenticatedRequest, @Query() pagination: PaginationDto) {
        return await this.participantsService.findMyParticipations(req.user.id, pagination);
    }

    @Get(':campaignId')
    @ApiOperation({ summary: 'List campaign participants' })
    @ApiResponse({ status: 200, description: 'Campaign participants retrieved successfully' })
    @ApiResponse({ status: 403, description: 'You cannot manage this campaign' })
    @ApiResponse({ status: 404, description: 'Campaign not found' })
    async findCampaignParticipants(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Query() pagination: PaginationDto) {
        return await this.participantsService.findCampaignParticipants(campaignId, pagination);
    }

    @Patch(':campaignId/:userId/remove')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Remove a participant from a campaign' })
    @ApiResponse({ status: 204, description: 'Participant removed successfully' })
    @ApiResponse({ status: 403, description: 'You cannot manage this campaign' })
    @ApiResponse({ status: 404, description: 'Campaign or active participation not found' })
    async removeParticipant(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Param('userId', ParseUUIDPipe) userId: string, @Req() req: AuthenticatedRequest): Promise<void> {
        await this.participantsService.removeParticipant(campaignId, userId, req.user.id);
    }

    @Patch(':campaignId/leave')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Leave a campaign', description: 'Leaves a campaign and permanently deletes the participant progress.', })
    @ApiResponse({ status: 204, description: 'Successfully left campaign', })
    @ApiResponse({ status: 404, description: 'Active participation not found', })
    async leaveCampaign(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Req() req: AuthenticatedRequest,): Promise<void> {
        await this.participantsService.leaveCampaign(campaignId, req.user.id,);
    }
}
