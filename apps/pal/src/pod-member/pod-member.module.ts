import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { JOB_COMPLIANCE_CHECK_POD_MEMBER } from "src/config/constants";
import { PodModule } from "src/pod/pod.module";
import { RedisModule } from "src/redis";
import { VirtualDeviceModule } from "src/virtual-device";

import { PodMember, PodMemberSchema } from "./entities/pod-member.entity";
import { PodMemberComplianceProcessor } from "./pod-member-compliance.processor";
import { PodMemberComplianceService } from "./pod-member-compliance.service";
import { PodMemberController } from "./pod-member.controller";
import { PodMemberService } from "./pod-member.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: PodMember.name,
        schema: PodMemberSchema,
      },
    ]),
    BullModule.registerQueue({
      name: JOB_COMPLIANCE_CHECK_POD_MEMBER,
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
      },
    }),
    VirtualDeviceModule,
    PodModule,
    RedisModule,
  ],
  controllers: [PodMemberController],
  providers: [
    PodMemberService,
    PodMemberComplianceService,
    PodMemberComplianceProcessor,
  ],
  exports: [PodMemberService, PodMemberComplianceService],
})
export class PodMemberModule {}
