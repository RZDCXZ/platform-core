import { PickType } from '@nestjs/swagger';

import { CounterDoc } from '../entities/counter.entity';

export class IncrementCounterDto extends PickType(CounterDoc, [
  'name',
] as const) {}
