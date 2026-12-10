import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    Allow,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
} from 'class-validator';

export class CreateSubmissionDto {
    @ApiProperty({
        example: '550e8400-e29b-41d4-a716-446655440000',
        description: 'Mission ID',
    })
    @IsUUID('4', { message: 'Mission ID must be a valid UUID' })
    missionId: string;

    @ApiProperty({ type: 'string', format: 'binary', description: 'Mission evidence', })
    @Allow()
    evidenceUrl: string;

    @ApiPropertyOptional({
        example: 'I planted a tree near the campus entrance.',
        description: 'Participant explanation of how the mission was completed',
        maxLength: 1000,
    })
    @IsOptional()
    @IsString({ message: 'Participant comment must be a string' })
    @MaxLength(1000, {
        message: 'Participant comment must not exceed 1000 characters',
    })
    participantComment?: string;
}