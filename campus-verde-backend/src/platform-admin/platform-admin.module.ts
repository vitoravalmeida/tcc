import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PlatformAdminController } from './platform-admin.controller';
import { PlatformAdminService } from './platform-admin.service';
import { CampaignsModule } from '../campaigns/campaigns.module';

import { User } from '../users/entities/user.entity';
import { Campaign } from '../campaigns/entities/campaign.entity';
import { CampaignsParticipant } from '../campaigns-participant/entities/campaigns-participant.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            User,
            Campaign,
            CampaignsParticipant,
        ]),
        CampaignsModule,
    ],
    controllers: [PlatformAdminController],
    providers: [PlatformAdminService],
})
export class PlatformAdminModule {}