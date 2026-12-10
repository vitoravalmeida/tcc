import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

export class AddParticipantByEmailDto {
    @IsEmail()
      @MaxLength(255)
      @IsNotEmpty()
      @ApiProperty({ example: 'user@example.com', description: 'User email', })
    email: string;
}