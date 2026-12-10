import { Module } from '@nestjs/common';
import { SubmissionsService } from './submissions.service';
import { SubmissionsController } from './submissions.controller';
import { CampaignsParticipant } from '../campaigns-participant/entities/campaigns-participant.entity';
import { Submission } from './entities/submission.entity';
import { Mission } from '../missions/entities/mission.entity';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Submission, User, Mission, CampaignsParticipant]),
        CampaignsModule,
    ],
    controllers: [SubmissionsController],
    providers: [SubmissionsService],
    exports: [SubmissionsService],
})
export class SubmissionsModule { }
