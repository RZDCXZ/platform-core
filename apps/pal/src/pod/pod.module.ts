import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Pod, PodSchema } from "./entities/pod.entity";
import { PodService } from "./pod.service";
import { PodController } from "./pod.controller";
import { VirtualDeviceModule } from "src/virtual-device";
import {
  PodMember,
  PodMemberSchema,
} from "src/pod-member/entities/pod-member.entity";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Pod.name, schema: PodSchema }]),
    VirtualDeviceModule,
    MongooseModule.forFeature([
      { name: PodMember.name, schema: PodMemberSchema },
    ]),
  ],
  providers: [PodService],
  controllers: [PodController],
  exports: [PodService],
})
export class PodModule {}
