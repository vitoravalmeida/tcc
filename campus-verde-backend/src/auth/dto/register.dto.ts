
import { ApiProperty } from '@nestjs/swagger';
import {
    IsEmail,
    IsNotEmpty,
    IsString,
    MinLength,
    MaxLength,
    IsEnum,
} from 'class-validator';
import { CampusCourse } from '../../users/enums/campus-course.enum';

export class RegisterDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    @ApiProperty({ example: 'Vitor Alexandre Vianna de Almeida', description: 'User full name', })
    name: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(100)
    @ApiProperty({ example: 'vitoravalmeida', description: 'Unique username', })
    username: string;

    @IsEmail()
    @IsNotEmpty()
    @MaxLength(255)
    @ApiProperty({ example: 'user@example.com', description: 'User email', })
    email: string;

    @ApiProperty({ enum: CampusCourse, example: CampusCourse.AnaliseDesenvolvimentoSistemas,})
    @IsEnum(CampusCourse)
    course: CampusCourse;

    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @ApiProperty({ example: 'SenhaSegura123', description: 'User password', writeOnly: true, })
    password: string;
}
