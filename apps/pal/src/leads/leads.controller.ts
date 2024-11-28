import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { Public } from 'src/auth';

import { CreateLeadsDto } from './dto/create-leads.dto';
import { Leads } from './entities/leads.entity';
import { LeadsService } from './leads.service';

@ApiTags('leads')
@ApiBearerAuth()
@Controller('leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  /**
   * Create leads
   */
  @ApiOperation({ operationId: 'createLeads' })
  @ApiCreatedResponse({
    description: 'The leads has been successfully created.',
    type: Leads,
  })
  @Post()
  @Public()
  create(@Body() createDto: CreateLeadsDto) {
    return this.leadsService.create(createDto);
  }
}
