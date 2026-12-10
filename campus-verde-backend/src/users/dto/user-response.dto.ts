
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CampusCourse } from '../enums/campus-course.enum';
import { IsOptional } from 'class-validator';

export class UserResponseDto {
  @ApiProperty({ example: 'user-id' })
  id: string;

  @ApiProperty({ example: 'John Doe' })
  name: string;

  @ApiProperty({ example: 'johndoe' })
  username: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ enum: CampusCourse, nullable: true, example: CampusCourse.AnaliseDesenvolvimentoSistemas })
  course: CampusCourse | null;

  @ApiProperty({ example: 'USER' })
  role: string;

  @ApiProperty({ example: 'PENDING' })
  status: string;

  @ApiPropertyOptional({ type: String, nullable: true, example: 'uploads/avatars/17123456789-avatar.png', description: 'User avatar path', })
  avatarUrl?: string | null;

  @ApiProperty({ example: '2026-06-25T15:14:03.473Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-06-25T15:14:03.473Z' })
  updatedAt: Date;
}
