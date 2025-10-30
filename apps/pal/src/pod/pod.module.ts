import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { JOB_COMPLIANCE_CHECK_POD } from "src/config/constants";
import {
  PodMember,
  PodMemberSchema,
} from "src/pod-member/entities/pod-member.entity";
import { RedisModule } from "src/redis";
import { VirtualDeviceModule } from "src/virtual-device";

import { Pod, PodSchema } from "./entities/pod.entity";
import { PodComplianceProcessor } from "./pod-compliance.processor";
import { PodComplianceService } from "./pod-compliance.service";
import { PodController } from "./pod.controller";
import { PodService } from "./pod.service";
import { CharacterModule } from "../character";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Pod.name, schema: PodSchema }]),
    BullModule.registerQueue({
      name: JOB_COMPLIANCE_CHECK_POD,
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
    MongooseModule.forFeature([
      { name: PodMember.name, schema: PodMemberSchema },
    ]),
    CharacterModule,
    RedisModule,
  ],
  providers: [PodService, PodComplianceService, PodComplianceProcessor],
  controllers: [PodController],
  exports: [PodService, PodComplianceService],
})
export class PodModule {}
