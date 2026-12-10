import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { UsersModule } from '../users/users.module';
import { CampaignsParticipant } from './entities/campaigns-participant.entity';
import { CampaignsParticipantService } from './campaigns-participant.service';
import { CampaignsParticipantController } from './campaigns-participant.controller';
import { Submission } from '../submissions/entities/submission.entity';

@Module({
    imports: [ TypeOrmModule.forFeature([ CampaignsParticipant, Submission, ]), CampaignsModule, UsersModule, ],
    providers: [CampaignsParticipantService],
    controllers: [CampaignsParticipantController],
})
export class CampaignsParticipantModule {}