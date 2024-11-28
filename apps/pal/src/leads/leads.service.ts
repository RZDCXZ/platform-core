import { CoreAPIClient as PmsCoreAPIClient } from '@haivivi/pms-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';

import { CreateLeadsDto } from './dto/create-leads.dto';
import { Leads } from './entities/leads.entity';

@Injectable()
export class LeadsService {
  constructor(
    @Inject('PMS_CLIENT') private readonly pmsClient: PmsCoreAPIClient,
  ) {}

  async create(createDto: CreateLeadsDto) {
    const res = await this.pmsClient.createLeads({
      body: {
        ...createDto,
      },
    });
    return plainToClass(Leads, res.data);
  }
}
