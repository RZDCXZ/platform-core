import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty } from 'class-validator';

import { BomItem } from '../entities/bom-item.entity';

export class AddBomDto extends OmitType(BomItem, ['material']) {
  /**
   * 物料Id
   */
  @IsNotEmpty()
  @IsMongoId()
  materialId: string;
}
