import { createLeads } from '@haivivi/pms-sdk-ts-fetch';
import { Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';

import { CreateLeadsDto } from './dto/create-leads.dto';
import { Leads } from './entities/leads.entity';

@Injectable()
export class LeadsService {
  async create(createDto: CreateLeadsDto) {
    const res = await createLeads({
      body: {
        ...createDto,
      },
    });
    return plainToClass(Leads, res.data);
  }
}
