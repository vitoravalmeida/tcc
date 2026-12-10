import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength, ValidateIf } from 'class-validator';

import { SubmissionStatus } from '../enums/submission-status.enum';

export class ReviewSubmissionDto {
    @ApiProperty({
        enum: [SubmissionStatus.APPROVED, SubmissionStatus.REJECTED],
        example: SubmissionStatus.APPROVED,
        description: 'Submission review decision',
    })
    @IsIn(
        [SubmissionStatus.APPROVED, SubmissionStatus.REJECTED],
        { message: 'Status must be APPROVED or REJECTED' },
    )
    status: SubmissionStatus.APPROVED | SubmissionStatus.REJECTED;

    @ApiPropertyOptional({
        example: 'Evidence successfully verified',
        description: 'Review comment',
        maxLength: 1000,
    })
    @ValidateIf((dto: ReviewSubmissionDto) =>
        dto.status === SubmissionStatus.REJECTED
    )
    @IsString({ message: 'Review comment must be a string' })
    @IsNotEmpty({ message: 'Review comment is required when rejecting a submission' })
    @MaxLength(1000, {
        message: 'Review comment must not exceed 1000 characters',
    })
    reviewComment?: string;
}