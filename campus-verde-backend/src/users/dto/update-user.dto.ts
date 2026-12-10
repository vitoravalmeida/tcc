import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsEnum
} from 'class-validator';
import { CampusCourse } from '../enums/campus-course.enum';

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  @MaxLength(150)
  @ApiPropertyOptional({ example: 'Vitor Alexandre Vianna de Almeida', description: 'User full name', })
  name?: string;

  @IsString()
  @IsOptional()
  @MinLength(4)
  @MaxLength(100)
  @ApiPropertyOptional({ example: 'vitoravalmeida', description: 'Unique username', })
  username?: string;

  @IsEmail()
  @MaxLength(255)
  @IsOptional()
  @ApiPropertyOptional({ example: 'user@example.com', description: 'User email', })
  email?: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ enum: CampusCourse, example: CampusCourse.AnaliseDesenvolvimentoSistemas, })
  @IsEnum(CampusCourse)
  course: CampusCourse;

 @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'User avatar file', })
  @IsOptional()
  avatar?: any;
}