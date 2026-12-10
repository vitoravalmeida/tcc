import { Test, TestingModule } from '@nestjs/testing';
import { CampaignsParticipantController } from './campaigns-participant.controller';

describe('CampaignsParticipantController', () => {
  let controller: CampaignsParticipantController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CampaignsParticipantController],
    }).compile();

    controller = module.get<CampaignsParticipantController>(CampaignsParticipantController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
