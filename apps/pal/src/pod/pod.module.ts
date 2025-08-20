import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  PodMember,
  PodMemberSchema,
} from "src/pod-member/entities/pod-member.entity";
import { VirtualDeviceModule } from "src/virtual-device";

import { Pod, PodSchema } from "./entities/pod.entity";
import { PodController } from "./pod.controller";
import { PodService } from "./pod.service";
import { CharacterModule } from "../character";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Pod.name, schema: PodSchema }]),
    VirtualDeviceModule,
    MongooseModule.forFeature([
      { name: PodMember.name, schema: PodMemberSchema },
    ]),
    CharacterModule,
  ],
  providers: [PodService],
  controllers: [PodController],
  exports: [PodService],
})
export class PodModule {}
