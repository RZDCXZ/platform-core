import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { ProjectModule } from "src/project/project.module";
import { ProviderModule } from "src/provider/provider.module";

import {
  SMSSignature,
  SMSSignatureSchema,
} from "./entities/sms-signature.entity";
import { SMSSignatureController } from "./sms-signature.controller";
import { SMSSignatureService } from "./sms-signature.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: SMSSignature.name,
        schema: SMSSignatureSchema,
      },
    ]),
    ProjectModule,
    ProviderModule,
  ],
  controllers: [SMSSignatureController],
  providers: [SMSSignatureService],
  exports: [SMSSignatureService],
})
export class SMSSignatureModule {}
