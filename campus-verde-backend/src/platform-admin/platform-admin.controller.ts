import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { PlatformAdminService, UserAdminResponse } from './platform-admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/enums/user-role.enum';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResponse } from '../common/interfaces/paginated-response.interface';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { SuspendUserDto } from './dto/suspend-user.dto';
import { CampaignsService } from '../campaigns/campaigns.service';

@ApiTags('Platform Admin')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Unauthorized' })
@ApiResponse({ status: 403, description: 'Forbidden access' })
@Controller('platform-admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.PLATFORM_ADMIN)
export class PlatformAdminController {
    constructor(
        private readonly platformAdminService: PlatformAdminService,

        private readonly campaignsService: CampaignsService,
    ) { }


    @Get('users')
    @ApiOperation({ summary: 'List all platform users' })
    @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
    async findAllUsers(@Query() pagination: PaginationDto): Promise<PaginatedResponse<UserAdminResponse>> {
        return await this.platformAdminService.findAllUsers(pagination);
    }

    @Get('users/:id')
    @ApiOperation({ summary: 'Find platform user by ID' })
    @ApiResponse({ status: 200, description: 'User retrieved successfully' })
    @ApiResponse({ status: 400, description: 'Invalid user ID' })
    @ApiResponse({ status: 404, description: 'User not found' })
    async findUserById(@Param('id', ParseUUIDPipe) id: string): Promise<UserAdminResponse> {
        return await this.platformAdminService.findUserById(id);
    }

    @Post('users')
    @ApiOperation({ summary: 'Create a platform user' })
    @ApiResponse({ status: 201, description: 'User created successfully' })
    @ApiResponse({ status: 400, description: 'Invalid user data' })
    @ApiResponse({ status: 403, description: 'Forbidden access' })
    @ApiResponse({ status: 409, description: 'Email or username already registered' })
    async createUser(@Body() dto: CreateAdminUserDto): Promise<UserAdminResponse> {
        return await this.platformAdminService.createUser(dto);
    }

    @Delete('users/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete a platform user' })
    @ApiResponse({ status: 204, description: 'User deleted successfully' })
    @ApiResponse({ status: 403, description: 'User cannot be deleted' })
    @ApiResponse({ status: 404, description: 'User not found' })
    async deleteUser(@Param('id', ParseUUIDPipe) id: string, @Req() req: Request & { user: { id: string } }): Promise<void> {
        await this.platformAdminService.deleteUser(id, req.user.id);
    }

    @Get('metrics')
    @ApiOperation({ summary: 'Get platform metrics', })
    getMetrics() {
        return this.platformAdminService.getMetrics();
    }

    @Get('campaigns')
    @ApiOperation({ summary: 'List all platform campaigns', })
    @ApiResponse({ status: 200, description: 'Campaigns retrieved successfully', })
    async findAllCampaigns(@Query() pagination: PaginationDto) {
        return await this.platformAdminService.findAllCampaigns(pagination);
    }


    @Patch('users/:id/suspend')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Suspend a platform user', description: 'Suspend a user for 24 hours, 7 days, or permanently', })
    @ApiResponse({ status: 204, description: 'User suspended successfully', })
    @ApiResponse({ status: 400, description: 'Invalid suspension data', })
    @ApiResponse({ status: 403, description: 'User cannot be suspended', })
    @ApiResponse({ status: 404, description: 'User not found', })
    @ApiResponse({ status: 409, description: 'User is already suspended', })
    async suspendUser(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SuspendUserDto, @Req() req: Request & { user: { id: string } },): Promise<void> {
        await this.platformAdminService.suspendUser(id, req.user.id, dto,);
    }

    @Patch('campaigns/:id/deactivate')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Deactivate a campaign' })
    async deactivateCampaign(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<void> {
        await this.campaignsService.deactivateCampaign(id);
    }

    @Patch('campaigns/:id/reactivate')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Reactivate an inactive campaign' })
    async reactivateCampaign(
        @Param('id', ParseUUIDPipe) id: string,
        @Req() req: Request & { user: { id: string } },
    ): Promise<void> {
        await this.campaignsService.activateCampaign(id, req.user.id);
    }

    @Delete('campaigns/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete a campaign' })
    async deleteCampaign(
        @Param('id', ParseUUIDPipe) id: string,
        @Req() req: Request & { user: { id: string } },
    ): Promise<void> {
        await this.campaignsService.deleteCampaign(id, req.user.id);
    }
}