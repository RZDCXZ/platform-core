import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  Captcha,
  CaptchaSchema,
} from "src/captcha/entities/captcha.entity";
import {
  Namespace,
  NamespaceSchema,
} from "src/namespace/entities/namespace.entity";
import {
  Session,
  SessionSchema,
} from "src/session/entities/session.entity";
import { User, UserSchema } from "src/user/entities/user.entity";

import { IndexSyncService } from "./index-sync.service";

/**
 * MongoDB 索引同步模块
 * 在应用启动时自动检测并同步数据库索引
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Session.name, schema: SessionSchema },
      { name: Namespace.name, schema: NamespaceSchema },
      { name: Captcha.name, schema: CaptchaSchema },
    ]),
  ],
  providers: [IndexSyncService],
  exports: [IndexSyncService],
})
export class MongoIndexModule {}
