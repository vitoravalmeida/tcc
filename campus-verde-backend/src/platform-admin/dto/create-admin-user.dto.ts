import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

import { UserRole } from '../../users/enums/user-role.enum';
import { CampusCourse } from '../../users/enums/campus-course.enum';

export class CreateAdminUserDto {
    @ApiProperty({ example: 'João Silva' })
    @IsString()
    name: string;

    @ApiProperty({ example: 'joao123' })
    @IsString()
    username: string;

    @ApiProperty({ example: 'joao@example.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'StrongPassword123' })
    @IsString()
    @MinLength(8)
    password: string;

    @ApiPropertyOptional({ enum: CampusCourse })
    @IsOptional()
    @IsEnum(CampusCourse)
    course?: CampusCourse;

    @ApiPropertyOptional({ enum: UserRole, description: 'Role assigned to the new user', default: UserRole.USER })
    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;
}