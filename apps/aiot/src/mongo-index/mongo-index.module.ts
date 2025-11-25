import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Agent, AgentSchema } from "src/agent/entities/agent.entity";
import {
  Counter,
  CounterSchema,
} from "src/counter/entities/counter.entity";
import { Gear, GearSchema } from "src/gear/entities/gear.entity";
import {
  Project,
  ProjectSchema,
} from "src/project/entities/project.entity";

import { IndexSyncService } from "./index-sync.service";

/**
 * MongoDB 索引同步模块
 * 在应用启动时自动检测并同步数据库索引
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Project.name, schema: ProjectSchema },
      { name: Gear.name, schema: GearSchema },
      { name: Counter.name, schema: CounterSchema },
      { name: Agent.name, schema: AgentSchema },
    ]),
  ],
  providers: [IndexSyncService],
  exports: [IndexSyncService],
})
export class MongoIndexModule {}
