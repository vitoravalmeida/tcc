import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CampaignsService } from './campaigns.service';
import { CampaignsController } from './campaigns.controller';
import { Campaign } from './entities/campaign.entity';
import { CampaignsParticipant } from '../campaigns-participant/entities/campaigns-participant.entity';
import { Mission } from '../missions/entities/mission.entity';
import { Submission } from '../submissions/entities/submission.entity';
import { User } from '../users/entities/user.entity';

@Module({
    imports: [ TypeOrmModule.forFeature([ Campaign, CampaignsParticipant, Mission, Submission, User ]), ],
    controllers: [CampaignsController],
    providers: [CampaignsService],
    exports: [CampaignsService],
})
export class CampaignsModule {}