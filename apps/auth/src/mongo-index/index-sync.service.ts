import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import {
  BaseIndexSyncService,
  IndexSyncOptions,
} from "@repo/shared-module/index-sync/index";
import { Model } from "mongoose";

import { Captcha } from "src/captcha/entities/captcha.entity";
import { settings } from "src/config";
import { Namespace } from "src/namespace/entities/namespace.entity";
import { Session } from "src/session/entities/session.entity";
import { User } from "src/user/entities/user.entity";

@Injectable()
export class IndexSyncService extends BaseIndexSyncService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Session.name) private sessionModel: Model<Session>,
    @InjectModel(Namespace.name) private namespaceModel: Model<Namespace>,
    @InjectModel(Captcha.name) private captchaModel: Model<Captcha>,
  ) {
    super();
  }

  /**
   * 返回需要同步的 Model 列表
   */
  protected getModels(): Model<any>[] {
    return [
      this.userModel,
      this.sessionModel,
      this.namespaceModel,
      this.captchaModel,
    ];
  }

  /**
   * 配置选项
   */
  protected getOptions(): IndexSyncOptions {
    const indexSync = settings.mongo.indexSync;

    return {
      enabled: indexSync.enabled,
      failOnError:
        indexSync.failOnError ?? process.env.NODE_ENV !== "production",
    };
  }
}
