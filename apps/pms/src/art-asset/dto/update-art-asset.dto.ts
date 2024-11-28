import { PartialType } from '@nestjs/swagger';

import { CreateArtAssetDto } from './create-art-asset.dto';

export class UpdateArtAssetDto extends PartialType(CreateArtAssetDto) {}
