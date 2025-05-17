import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { PartnerModule } from "src/partner";
import { ResourceModule } from "src/resource/resource.module";

import {
  ResourceLabel,
  ResourceLabelSchema,
} from "./entities/resource-label.entity";
import { ResourceLabelController } from "./resource-label.controller";
import { ResourceLabelService } from "./resource-label.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: ResourceLabel.name,
        schema: ResourceLabelSchema,
      },
    ]),
    forwardRef(() => ResourceModule),
    PartnerModule,
  ],
  controllers: [ResourceLabelController],
  providers: [ResourceLabelService],
  exports: [ResourceLabelService],
})
export class ResourceLabelModule {}
