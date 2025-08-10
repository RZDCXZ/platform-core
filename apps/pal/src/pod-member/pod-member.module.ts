import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { PodMember, PodMemberSchema } from "./entities/pod-member.entity";
import { PodMemberController } from "./pod-member.controller";
import { PodMemberService } from "./pod-member.service";
import { VirtualDeviceModule } from "src/virtual-device";
import { PodModule } from "src/pod/pod.module";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: PodMember.name,
        schema: PodMemberSchema,
      },
    ]),
    VirtualDeviceModule,
    PodModule,
  ],
  controllers: [PodMemberController],
  providers: [PodMemberService],
  exports: [PodMemberService],
})
export class PodMemberModule {}
