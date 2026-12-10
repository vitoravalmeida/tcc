
import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsEmail,
} from 'class-validator';

export class ChangeEmailDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ example: 'email@example.com', description: 'User email', writeOnly: true, })
  @MaxLength(255)
  currentEmail: string;

  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
@ApiProperty({ example: 'email@example.com', description: 'User email', writeOnly: true, })
  newEmail: string;
}
