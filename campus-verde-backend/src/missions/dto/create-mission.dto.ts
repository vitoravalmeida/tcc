import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateMissionDto {
    @ApiProperty({ example: 'Plant a tree', description: 'Mission title' })
    @IsString({ message: 'Title must be a string' })
    @IsNotEmpty({ message: 'Title is required' })
    @MaxLength(255, { message: 'Title must not exceed 255 characters' })
    title: string;

    @ApiProperty({ example: 'Plant a tree on campus and submit evidence.', description: 'Mission description' })
    @IsString({ message: 'Description must be a string' })
    @IsNotEmpty({ message: 'Description is required' })
    description: string;

    @ApiProperty({ example: 100, description: 'Points awarded for completing the mission' })
    @IsInt({ message: 'Points must be an integer' })
    @Min(0, { message: 'Points cannot be negative' })
    points: number;
}