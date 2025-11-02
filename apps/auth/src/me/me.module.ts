import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { CaptchaModule } from "src/captcha";
import { JOB_COMPLIANCE_CHECK_USER } from "src/config/constants";
import { NamespaceModule } from "src/namespace";
import { RedisModule } from "src/redis";
import { SessionModule } from "src/session";
import { User, UserModule, UserSchema } from "src/user";

import { MeController } from "./me.controller";
import { UserComplianceProcessor } from "./user-compliance.processor";
import { UserComplianceService } from "./user-compliance.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
    ]),
    UserModule,
    CaptchaModule,
    NamespaceModule,
    SessionModule,
    BullModule.registerQueue({
      name: JOB_COMPLIANCE_CHECK_USER,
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
    RedisModule,
  ],
  controllers: [MeController],
  providers: [UserComplianceService, UserComplianceProcessor],
  exports: [UserComplianceService],
})
export class MeModule {}
