import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { RedisModule } from "src/redis";

import { AgentController } from "./agent.controller";
import { AgentService } from "./agent.service";
import { Agent, AgentSchema } from "./entities/agent.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Agent.name,
        schema: AgentSchema,
      },
    ]),
    RedisModule,
  ],
  controllers: [AgentController],
  providers: [AgentService],
  exports: [AgentService],
})
export class AgentModule {}
