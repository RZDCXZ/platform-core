import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { CRON_RESOURCE_POLICY_SYNC } from "src/config/constants";
import { PalClientModule } from "src/pal-client";
import { PartnerModule } from "src/partner";
import { PmsClientModule } from "src/pms-client";

import {
  ResourcePolicy,
  ResourcePolicySchema,
} from "./entities/resource-policy.entity";
import { ResourcePolicySyncProcessor } from "./resource-policy-sync.processor";
import { ResourcePolicyController } from "./resource-policy.controller";
import { ResourcePolicyScheduleService } from "./resource-policy.schedule.service";
import { ResourcePolicyService } from "./resource-policy.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: ResourcePolicy.name,
        schema: ResourcePolicySchema,
      },
    ]),
    BullModule.registerQueue({
      name: CRON_RESOURCE_POLICY_SYNC,
    }),
    PalClientModule,
    PmsClientModule,
    PartnerModule,
  ],
  controllers: [ResourcePolicyController],
  providers: [
    ResourcePolicyService,
    ResourcePolicyScheduleService,
    ResourcePolicySyncProcessor,
  ],
  exports: [ResourcePolicyService],
})
export class ResourcePolicyModule {}
