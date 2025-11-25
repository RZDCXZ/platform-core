import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  Project,
  ProjectSchema,
} from "src/project/entities/project.entity";
import {
  Provider,
  ProviderSchema,
} from "src/provider/entities/provider.entity";
import {
  Recipient,
  RecipientSchema,
} from "src/recipient/entities/recipient.entity";

import { IndexSyncService } from "./index-sync.service";

/**
 * MongoDB 索引同步模块
 * 在应用启动时自动检测并同步数据库索引
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Project.name, schema: ProjectSchema },
      { name: Provider.name, schema: ProviderSchema },
      { name: Recipient.name, schema: RecipientSchema },
    ]),
  ],
  providers: [IndexSyncService],
  exports: [IndexSyncService],
})
export class MongoIndexModule {}

