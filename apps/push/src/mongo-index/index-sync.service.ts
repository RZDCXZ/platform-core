import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import {
  BaseIndexSyncService,
  IndexSyncOptions,
} from "@repo/shared-module/index-sync/index";
import { Model } from "mongoose";

import { settings } from "src/config";
import { Project } from "src/project/entities/project.entity";
import { Provider } from "src/provider/entities/provider.entity";
import { Recipient } from "src/recipient/entities/recipient.entity";

@Injectable()
export class IndexSyncService extends BaseIndexSyncService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<Project>,
    @InjectModel(Provider.name) private providerModel: Model<Provider>,
    @InjectModel(Recipient.name) private recipientModel: Model<Recipient>,
  ) {
    super();
  }

  protected getModels(): Model<any>[] {
    return [this.projectModel, this.providerModel, this.recipientModel];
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
