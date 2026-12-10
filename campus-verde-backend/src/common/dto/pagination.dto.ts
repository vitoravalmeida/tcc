import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class PaginationDto {
    @ApiPropertyOptional({ example: 1, default: 1, description: 'Page number' })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'Page must be an integer' })
    @Min(1, { message: 'Page must be at least 1' })
    page: number = 1;

    @ApiPropertyOptional({ example: 10, default: 10, description: 'Items per page' })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'Limit must be an integer' })
    @Min(1, { message: 'Limit must be at least 1' })
    @Max(50, { message: 'Limit cannot exceed 50' })
    limit: number = 10;

    
}