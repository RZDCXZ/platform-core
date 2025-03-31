import { OmitType, PartialType } from '@nestjs/swagger';

import { CreateStockSnapshotDto } from './create-stock-snapshot.dto';

// 排除 PK 字段，并使所有字段可选
export class UpdateStockSnapshotDto extends PartialType(
  OmitType(CreateStockSnapshotDto, [
    'cutoffTime',
    'mfrNo',
    'lotNo',
    'sellerNo',
    'seriesNo',
    'sku',
    'reseller',
  ] as const),
) {}
