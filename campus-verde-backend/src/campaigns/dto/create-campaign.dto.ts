
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

import { Themes } from '../enums/themes.enum';

export class CreateCampaignDto {
  @ApiProperty({ example: 'Árvores do Amanhã', description: 'Campaign title' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(255)
  title: string;

  @ApiProperty({ example: 'Campanha de plantio de árvores no IFRS Campus Rio Grande.', description: 'Campaign description' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1500)
  description: string;

  @ApiProperty({ enum: Themes, example: Themes.REFORESTATION, description: 'Environmental campaign theme' })
  @IsEnum(Themes)
  theme: Themes;

  @ApiPropertyOptional({ example: 'Kit sustentável para os três primeiros colocados', description: 'Campaign prize description', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  prizeDescription?: string | null;


  @ApiProperty({ type: 'string',format: 'binary', description: 'Campaign image file',})
  @IsOptional()
  photoFile?: string;

  @ApiProperty({ example: '2026-11-01', description: 'Campaign start date' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2026-11-30', description: 'Campaign end date' })
  @IsDateString()
  endDate: string;
}
