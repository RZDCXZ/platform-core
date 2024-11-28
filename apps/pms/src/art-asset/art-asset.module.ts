import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { ArtAssetController } from './art-asset.controller';
import { ArtAssetService } from './art-asset.service';
import { ArtAsset, ArtAssetSchema } from './entities/art-asset.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ArtAsset.name, schema: ArtAssetSchema },
    ]),
  ],
  controllers: [ArtAssetController],
  providers: [ArtAssetService],
  exports: [ArtAssetService],
})
export class ArtAssetModule {}
