import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsNotEmpty,
  IsEnum,
} from 'class-validator';
import { CampusCourse } from '../enums/campus-course.enum';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  @ApiProperty({ example: 'Vitor Alexandre Vianna de Almeida', description: 'User full name', })
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(4)
  @MaxLength(100)
  @ApiProperty({ example: 'vitoravalmeida', description: 'Unique username', })
  username: string;

  @IsEmail()
  @MaxLength(255)
  @IsNotEmpty()
  @ApiProperty({ example: 'user@example.com', description: 'User email', })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ enum: CampusCourse, example: CampusCourse.AnaliseDesenvolvimentoSistemas,})
  @IsEnum(CampusCourse)
  course: CampusCourse;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @MinLength(8)
  password_hash: string;
}