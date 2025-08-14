import { BullModule } from "@nestjs/bull";
import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AuthClientModule } from "src/auth-client";
import { CharacterModule } from "src/character";
import { ChatTopicModule } from "src/chat-topic";
import { CRON_ACCESS_POLICY_SYNC } from "src/config/constants";
import { PodcastModule } from "src/podcast";
import {
  UserFigurineToken,
  UserFigurineTokenModule,
  UserFigurineTokenSchema,
} from "src/user-figurine-token";
import { VirtualDeviceModule } from "src/virtual-device";
import { VoiceModule } from "src/voice";

import { AccessPolicySyncProcessor } from "./access-policy-sync.processor";
import { AccessPolicyController } from "./access-policy.controller";
import { AccessPolicyScheduleService } from "./access-policy.schedule.service";
import { AccessPolicyService } from "./access-policy.service";
import {
  AccessPolicy,
  AccessPolicySchema,
} from "./entities/access-policy.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: AccessPolicy.name,
        schema: AccessPolicySchema,
      },
      {
        name: UserFigurineToken.name,
        schema: UserFigurineTokenSchema,
      },
    ]),
    VoiceModule,
    CharacterModule,
    VirtualDeviceModule,
    ChatTopicModule,
    PodcastModule,
    BullModule.registerQueue({
      name: CRON_ACCESS_POLICY_SYNC,
    }),
    forwardRef(() => UserFigurineTokenModule),
    AuthClientModule,
  ],
  controllers: [AccessPolicyController],
  providers: [
    AccessPolicyService,
    AccessPolicyScheduleService,
    AccessPolicySyncProcessor,
  ],
  exports: [AccessPolicyService],
})
export class AccessPolicyModule {}
