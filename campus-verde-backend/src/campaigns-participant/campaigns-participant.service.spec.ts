import { Test, TestingModule } from '@nestjs/testing';
import { CampaignsParticipantService } from './campaigns-participant.service';

describe('CampaignsParticipantService', () => {
  let service: CampaignsParticipantService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CampaignsParticipantService],
    }).compile();

    service = module.get<CampaignsParticipantService>(CampaignsParticipantService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
