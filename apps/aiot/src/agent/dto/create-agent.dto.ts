import { PickType } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty } from 'class-validator';

import { AgentDoc } from '../entities/agent.entity';

export class CreateAgentDto extends PickType(AgentDoc, ['data']) {
  @IsNotEmpty()
  @IsMongoId()
  gearId: string;
}
