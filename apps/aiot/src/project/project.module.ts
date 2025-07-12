import {
  MiddlewareConsumer,
  Module,
  NestModule,
  OnModuleInit,
  RequestMethod,
} from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AgentModule, LoadAgentMiddleware } from "src/agent";
import { AuthClientModule } from "src/auth-client";
import { CounterModule } from "src/counter";
import { GearModule, LoadGearMiddleware } from "src/gear";

import { Project, ProjectSchema } from "./entities/project.entity";
import { LoadProjectMiddleware } from "./project-load.middleware";
import { ProjectController } from "./project.controller";
import { ProjectService } from "./project.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Project.name,
        schema: ProjectSchema,
      },
    ]),
    AgentModule,
    GearModule,
    AuthClientModule,
    CounterModule,
  ],
  controllers: [ProjectController],
  providers: [ProjectService],
  exports: [ProjectService],
})
export class ProjectModule implements NestModule, OnModuleInit {
  constructor(private readonly projectService: ProjectService) {}
  onModuleInit() {
    this.projectService.createScope();
  }

  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoadProjectMiddleware).forRoutes(
      {
        path: "*projects/:projectKeyOrId",
        method: RequestMethod.ALL,
      },
      {
        path: "*projects/:projectKeyOrId/*",
        method: RequestMethod.ALL,
      },
    );

    consumer.apply(LoadGearMiddleware).forRoutes(
      {
        path: "*projects/:projectKeyOrId/gears/:gearId",
        method: RequestMethod.GET,
      },
      {
        path: "*projects/:projectKeyOrId/gears/:gearId",
        method: RequestMethod.PATCH,
      },
      {
        path: "*projects/:projectKeyOrId/gears/:gearId",
        method: RequestMethod.DELETE,
      },
      {
        path: "*projects/:projectKeyOrId/gears/:gearId/state",
        method: RequestMethod.GET,
      },
      {
        path: "*projects/:projectKeyOrId/gears/:searchCriteria/@signToken",
        method: RequestMethod.POST,
      },
      {
        path: "*projects/:projectKeyOrId/gears/:searchCriteria/@verifyData",
        method: RequestMethod.POST,
      },
      {
        path: "*projects/:projectKeyOrId/gears/:searchCriteria/@resetSession",
        method: RequestMethod.POST,
      },
    );

    consumer.apply(LoadAgentMiddleware).forRoutes(
      {
        path: "*projects/:projectKeyOrId/agents/:agentId",
        method: RequestMethod.GET,
      },
      {
        path: "*projects/:projectKeyOrId/agents/:agentId",
        method: RequestMethod.PATCH,
      },
    );
  }
}
