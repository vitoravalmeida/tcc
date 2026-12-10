import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mission } from './entities/mission.entity';
import { MissionsService } from './missions.service';
import { MissionsController } from './missions.controller';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { User } from '../users/entities/user.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Mission, User]), CampaignsModule],
    providers: [MissionsService],
    controllers: [MissionsController],
    exports: [MissionsService],
})
export class MissionsModule {}