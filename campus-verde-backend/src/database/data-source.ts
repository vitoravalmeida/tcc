
import 'dotenv/config';
import { DataSource } from 'typeorm';

import { User } from '../users/entities/user.entity';
import { VerifyCode } from '../auth/entities/verify-code.entity';
import { Campaign } from '../campaigns/entities/campaign.entity';
import { CampaignsParticipant } from '../campaigns-participant/entities/campaigns-participant.entity';
import { Mission } from '../missions/entities/mission.entity';
import { Submission } from '../submissions/entities/submission.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,

  entities: [User, VerifyCode, Campaign, CampaignsParticipant, Mission, Submission],

  migrations: ['src/database/migrations/*.ts'],

  synchronize: false,
});
