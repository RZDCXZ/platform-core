import { faker } from '@faker-js/faker/locale/af_ZA';
import { createLeads } from '@haivivi-platform/pms-sdk-ts';
import { Test, TestingModule } from '@nestjs/testing';

import { CreateLeadsDto } from './dto/create-leads.dto';
import { LeadsService } from './leads.service';

const mockLeads: CreateLeadsDto = {
  email: faker.internet.email(),
};

jest.mock('@haivivi-platform/pms-sdk-ts', () => ({
  createLeads: jest.fn(),
}));

describe('LeadsService', () => {
  let leadsService: LeadsService;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeadsService,
        {
          provide: 'PMS_CLIENT',
          useValue: {},
        },
      ],
    }).compile();

    leadsService = module.get<LeadsService>(LeadsService);

    (createLeads as jest.Mock).mockResolvedValue({
      data: {
        id: 'xxxx',
        ...mockLeads,
      },
    });
  });

  it('should be defined', () => {
    expect(leadsService).toBeDefined();
  });

  describe('createLeads', () => {
    it('should create a leads', async () => {
      const leads = await leadsService.create(mockLeads);
      expect(leads).toBeDefined();
      expect(leads).toMatchObject({ ...mockLeads });
    });
  });
});
