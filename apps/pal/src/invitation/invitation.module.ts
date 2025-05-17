import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { DeviceLogModule } from "src/device-log";
import { UserModule } from "src/user";
import { VirtualDeviceModule } from "src/virtual-device";

import { Invitation, InvitationSchema } from "./entities/invitation.entity";
import { InvitationController } from "./invitation.controller";
import { InvitationService } from "./invitation.service";

@Module({
  imports: [
    DeviceLogModule,
    MongooseModule.forFeature([
      {
        name: Invitation.name,
        schema: InvitationSchema,
      },
    ]),
    VirtualDeviceModule,
    UserModule,
  ],
  controllers: [InvitationController],
  providers: [InvitationService],
  exports: [InvitationService],
})
export class InvitationModule {}
