import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { GamificationService } from './gamification.service';
import { Submission } from '../submissions/entities/submission.entity';
import { Mission } from '../missions/entities/mission.entity';
import { CampaignsParticipant } from '../campaigns-participant/entities/campaigns-participant.entity';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { GamificationController } from './gamification.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([Submission, Mission, CampaignsParticipant]),
        CampaignsModule,
    ],
    controllers: [GamificationController],
    providers: [GamificationService],
    exports: [GamificationService],
})
export class GamificationModule { }