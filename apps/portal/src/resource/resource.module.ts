import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { PartnerModule } from "src/partner";
import { ResourceLabelModule } from "src/resource-label";

import { Resource, ResourceSchema } from "./entities/resource.entity";
import { ResourceController } from "./resource.controller";
import { ResourceService } from "./resource.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Resource.name,
        schema: ResourceSchema,
      },
    ]),
    forwardRef(() => ResourceLabelModule),
    PartnerModule,
  ],
  controllers: [ResourceController],
  providers: [ResourceService],
  exports: [ResourceService],
})
export class ResourceModule {}
