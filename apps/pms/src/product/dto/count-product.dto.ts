import { OmitType } from '@nestjs/swagger';

import { ListProductQuery } from './list-product.dto';

export class CountProductDto extends OmitType(ListProductQuery, [
  '_sort',
  '_limit',
  '_offset',
] as const) {}
