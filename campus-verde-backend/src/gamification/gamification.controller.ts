
import { Controller, Get, Param, ParseUUIDPipe, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

import { GamificationService } from './gamification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaginationDto } from '../common/dto/pagination.dto';

type AuthenticatedRequest = Request & {
    user: {
        id: string;
    };
};

@ApiTags('Gamification')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Unauthorized' })
@Controller('gamification')
@UseGuards(JwtAuthGuard)
export class GamificationController {
    constructor(
        private readonly gamificationService: GamificationService,
    ) { }

    @Get('campaign/:campaignId/ranking')
    @ApiOperation({ summary: 'Get campaign ranking' })
    @ApiResponse({ status: 200, description: 'Campaign ranking retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Campaign not found' })
    async getRanking(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Query() pagination: PaginationDto) {
        return await this.gamificationService.getRanking(campaignId, pagination);
    }

    @Get('campaign/:campaignId/progress')
    @ApiOperation({ summary: 'Get my campaign progress' })
    @ApiResponse({ status: 200, description: 'Campaign progress retrieved successfully' })
    @ApiResponse({ status: 403, description: 'User is not an active participant of this campaign' })
    @ApiResponse({ status: 404, description: 'Campaign not found' })
    async getMyProgress(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Req() req: AuthenticatedRequest) {
        return await this.gamificationService.getMyProgress(campaignId, req.user.id);
    }
}
