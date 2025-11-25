import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import {
  BaseIndexSyncService,
  IndexSyncOptions,
} from "@repo/shared-module/index-sync/index";
import { Model } from "mongoose";

import { Agent } from "src/agent/entities/agent.entity";
import { settings } from "src/config";
import { Counter } from "src/counter/entities/counter.entity";
import { Gear } from "src/gear/entities/gear.entity";
import { Project } from "src/project/entities/project.entity";

@Injectable()
export class IndexSyncService extends BaseIndexSyncService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<Project>,
    @InjectModel(Gear.name) private gearModel: Model<Gear>,
    @InjectModel(Counter.name) private counterModel: Model<Counter>,
    @InjectModel(Agent.name) private agentModel: Model<Agent>,
  ) {
    super();
  }

  /**
   * 返回需要同步的 Model 列表
   */
  protected getModels(): Model<any>[] {
    return [
      this.projectModel,
      this.gearModel,
      this.counterModel,
      this.agentModel,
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
