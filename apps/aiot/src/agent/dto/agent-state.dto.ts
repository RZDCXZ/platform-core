import { PickType } from '@nestjs/swagger';

import { AgentState } from '../entities/agent-state.entity';

export class AgentStateDto extends PickType(AgentState, ['beatAt']) {}
