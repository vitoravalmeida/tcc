
import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

import { SubmissionResponse, SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { ReviewSubmissionDto } from './dto/review-submission.dto';
import { Submission } from './entities/submission.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResponse } from '../common/interfaces/paginated-response.interface';
import { FileInterceptor } from '@nestjs/platform-express';
import { createMulterUpload } from '../common/uploads/multer.config';

type AuthenticatedRequest = Request & {
    user: {
        id: string;
    };
};

@ApiTags('Submissions')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Unauthorized' })
@Controller('submissions')
@UseGuards(JwtAuthGuard)
export class SubmissionsController {
    constructor(
        private readonly submissionsService: SubmissionsService,
    ) { }

    @Post()
    @UseInterceptors(FileInterceptor('evidenceUrl', createMulterUpload('submissions')))
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Submit a mission for review' })
    @ApiResponse({ status: 201, description: 'Submission created successfully' })
    @ApiResponse({ status: 400, description: 'Invalid submission data or inactive campaign' })
    @ApiResponse({ status: 403, description: 'User is not an active campaign participant' })
    @ApiResponse({ status: 404, description: 'Mission not found' })
    @ApiResponse({ status: 409, description: 'Submission already pending or approved' })
    async create(@UploadedFile() file: Express.Multer.File, @Body() dto: CreateSubmissionDto, @Req() req: AuthenticatedRequest): Promise<SubmissionResponse> {
        return await this.submissionsService.create(dto, req.user.id, file);
    }

    @Get('me')
    @ApiOperation({ summary: 'List my submissions' })
    @ApiResponse({ status: 200, description: 'Submissions retrieved successfully' })
    @ApiResponse({ status: 404, description: 'No submissions found' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async findMySubmissions(@Req() req: AuthenticatedRequest, @Query() pagination: PaginationDto): Promise<PaginatedResponse<SubmissionResponse>> {
        return await this.submissionsService.findMySubmissions(req.user.id, pagination);
    }

    @Get('campaign/:campaignId')
    @ApiOperation({ summary: 'List submissions from my campaign' })
    @ApiResponse({ status: 200, description: 'Submissions retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Campaign not found or access denied' })
    async findByCampaign(@Param('campaignId', ParseUUIDPipe) campaignId: string, @Req() req: AuthenticatedRequest, @Query() pagination: PaginationDto): Promise<PaginatedResponse<SubmissionResponse>> {
        return await this.submissionsService.findByCampaign(campaignId, req.user.id, pagination);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Find submission by ID' })
    @ApiResponse({ status: 200, description: 'Submission retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Submission not found or access denied' })
    async findById(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest): Promise<SubmissionResponse> {
        return await this.submissionsService.findById(id, req.user.id);
    }

    @Patch(':id/review')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Approve or reject a submission' })
    @ApiResponse({ status: 200, description: 'Submission reviewed successfully' })
    @ApiResponse({ status: 400, description: 'Invalid review data' })
    @ApiResponse({ status: 404, description: 'Submission not found or access denied' })
    @ApiResponse({ status: 409, description: 'Submission has already been reviewed' })
    async review(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ReviewSubmissionDto, @Req() req: AuthenticatedRequest): Promise<SubmissionResponse> {
        return await this.submissionsService.review(id, dto, req.user.id);
    }
}
