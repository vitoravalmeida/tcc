
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mail/mail.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { CampaignsParticipantModule } from './campaigns-participant/campaigns-participant.module';
import { MissionsModule } from './missions/missions.module';
import { SubmissionsModule } from './submissions/submissions.module';
import { GamificationModule } from './gamification/gamification.module';
import { PlatformAdminModule } from './platform-admin/platform-admin.module';
import { ContactModule } from './contact/contact.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.getOrThrow<string>('DB_HOST'),
        port: Number(config.getOrThrow<string>('DB_PORT')),
        username: config.getOrThrow<string>('DB_USERNAME'),
        password: config.getOrThrow<string>('DB_PASSWORD'),
        database: config.getOrThrow<string>('DB_DATABASE'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false,
        logging: false,
      }),
    }),

    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),

    UsersModule,

    AuthModule,

    MailModule,

    CampaignsModule,

    CampaignsParticipantModule,

    MissionsModule,

    SubmissionsModule,

    GamificationModule,

    PlatformAdminModule,

    ContactModule,
  ],

  controllers: [AppController],
  providers: [
    AppService,
   // {
   //   provide: APP_GUARD,
   //   useClass: ThrottlerGuard,
   // },
  ],
})
export class AppModule {}