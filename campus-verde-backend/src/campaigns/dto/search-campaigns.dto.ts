import { IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class SearchCampaignsDto extends PaginationDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsString()
    theme?: string;

    @IsOptional()
    @IsIn(['active', 'created', 'joined'])
    scope?: 'active' | 'created' | 'joined';

    @IsOptional()
    @IsIn(['default', 'alphabetical', 'participants'])
    order?: 'default' | 'alphabetical' | 'participants';
}