import { OmitType } from '@nestjs/swagger';

import { PlanDoc } from '../entities/plan.entity';

export class CreatePlanDto extends OmitType(PlanDoc, ['channels']) {}
