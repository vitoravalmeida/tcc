import { Body, Controller, Delete, ForbiddenException, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { Campaign } from './entities/campaign.entity';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/enums/user-role.enum';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResponse } from '../common/interfaces/paginated-response.interface';
import { createMulterUpload, getLocalFileUrl } from '../common/uploads/multer.config';
import { SearchCampaignsDto } from './dto/search-campaigns.dto';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';

type AuthenticatedRequest = Request & {
    user: {
        id: string;
        role: UserRole;
    };
};

@ApiTags('Campaigns')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Unauthorized' })
@Controller('campaigns')
export class CampaignsController {
    constructor(
        private readonly campaignsService: CampaignsService,
    ) { }


    @Post()
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('photoFile', createMulterUpload('campaigns')))
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Create a campaign with image' })
    @ApiResponse({ status: 201, description: 'Campaign created successfully', })
    @ApiResponse({ status: 400, description: 'Invalid campaign data', })
    async create(@UploadedFile() file: Express.Multer.File | undefined, @Body() dto: CreateCampaignDto, @Req() req: AuthenticatedRequest,): Promise<Campaign> {
        return this.campaignsService.create(
            dto,
            req.user.id,
            file,
        );
    }

    @Get()
    @ApiOperation({ summary: 'List all campaigns' })
    @ApiResponse({ status: 200, description: 'Campaigns retrieved successfully' })
    async findAll(@Query() pagination: PaginationDto, @Query('search') search?: string,) {
        return this.campaignsService.findAllCampagnActives(
            pagination,
            search,
        );
    }

    @Get('me')
    @ApiOperation({ summary: 'List my campaigns' })
    @ApiResponse({ status: 200, description: 'User campaigns retrieved successfully' })
    @UseGuards(JwtAuthGuard)
    async findMyCampaigns(@Req() req: AuthenticatedRequest, @Query() pagination: PaginationDto): Promise<PaginatedResponse<Campaign>> {
        return await this.campaignsService.findMyCampaigns(req.user.id, pagination);
    }

    @Get('search')
    @UseGuards(OptionalJwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Search campaigns with filters', description: 'Search campaigns by title, description, theme, scope and order. ' + 'Created and joined campaigns require authentication.', })
    @ApiResponse({ status: 200, description: 'Campaigns retrieved successfully', })
    @ApiResponse({ status: 400, description: 'Invalid search filters or pagination parameters', })
    @ApiResponse({ status: 401, description: 'Authentication required for created or joined campaigns', })
    @ApiOperation({ summary: 'Search campaigns with filters' })
    async searchCampaigns(@Query() filters: SearchCampaignsDto, @Req() req: Request & { user?: { id: string } },) {
        return this.campaignsService.searchCampaigns(
            filters,
            req.user?.id,
        );
    }

    @Get(':id')
    @ApiOperation({ summary: 'Find campaign by ID' })
    @ApiResponse({ status: 200, description: 'Campaign found successfully' })
    @ApiResponse({ status: 400, description: 'Invalid campaign ID' })
    @ApiResponse({ status: 404, description: 'Campaign not found' })
    async findOne(@Param('id') id: string) {
        return this.campaignsService.findDetailsById(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update campaign' })
    @ApiResponse({ status: 200, description: 'Campaign updated successfully' })
    @ApiResponse({ status: 400, description: 'Invalid campaign data' })
    @ApiResponse({ status: 404, description: 'Campaign not found or access denied' })
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('photoFile', createMulterUpload('campaigns')))
    @ApiConsumes('multipart/form-data')
    async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateCampaignDto, @Req() req: AuthenticatedRequest, @UploadedFile() file?: Express.Multer.File,) {
        return this.campaignsService.update(id, dto, req.user.id, file,);
    }


    @Patch(':id/activate')
    @Roles(UserRole.PLATFORM_ADMIN)
    @UseGuards(JwtAuthGuard)
    @ApiOperation({ summary: 'Approve and activate campaign' })
    @ApiResponse({ status: 200, description: 'Campaign activated successfully' })
    @ApiResponse({ status: 400, description: 'Campaign cannot be activated' })
    @ApiResponse({ status: 403, description: 'Forbidden access' })
    @ApiResponse({ status: 404, description: 'Campaign not found' })
    async activateCampaign(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest,): Promise<Campaign> {
        return this.campaignsService.activateCampaign(id, req.user.id);
    }

    @Patch(':id/finish')
    @ApiOperation({ summary: 'Finish campaign' })
    @ApiResponse({ status: 200, description: 'Campaign finished successfully' })
    @ApiResponse({ status: 400, description: 'Only active campaigns can be finished' })
    @ApiResponse({ status: 404, description: 'Campaign not found or access denied' })
    @UseGuards(JwtAuthGuard)
    async finishCampaign(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest): Promise<Campaign> {
        return await this.campaignsService.finishCampaign(id, req.user.id);
    }

    @Delete(':id')
    @Roles(UserRole.PLATFORM_ADMIN)
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete campaign' })
    @ApiResponse({ status: 204, description: 'Campaign deleted successfully' })
    @ApiResponse({ status: 403, description: 'Forbidden access' })
    @ApiResponse({ status: 404, description: 'Campaign not found' })
    @UseGuards(JwtAuthGuard)
    async deleteCampaign(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest): Promise<void> {
        await this.campaignsService.deleteCampaign(id, req.user.id);
    }
}