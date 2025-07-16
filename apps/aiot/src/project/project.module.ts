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
        path: "*projects/:projectSearchCriteria",
        method: RequestMethod.ALL,
      },
      {
        path: "*projects/:projectSearchCriteria/*",
        method: RequestMethod.ALL,
      },
    );

    consumer.apply(LoadGearMiddleware).forRoutes(
      {
        path: "*projects/:projectSearchCriteria/gears/:gearSearchCriteria",
        method: RequestMethod.GET,
      },
      {
        path: "*projects/:projectSearchCriteria/gears/:gearSearchCriteria",
        method: RequestMethod.PATCH,
      },
      {
        path: "*projects/:projectSearchCriteria/gears/:gearSearchCriteria",
        method: RequestMethod.DELETE,
      },
      {
        path: "*projects/:projectSearchCriteria/gears/:gearSearchCriteria/state",
        method: RequestMethod.GET,
      },
      {
        path: "*projects/:projectSearchCriteria/gears/:gearSearchCriteria/@signToken",
        method: RequestMethod.POST,
      },
      {
        path: "*projects/:projectSearchCriteria/gears/:gearSearchCriteria/@verifyData",
        method: RequestMethod.POST,
      },
      {
        path: "*projects/:projectSearchCriteria/gears/:gearSearchCriteria/@resetSession",
        method: RequestMethod.POST,
      },
    );

    consumer.apply(LoadAgentMiddleware).forRoutes(
      {
        path: "*projects/:projectSearchCriteria/agents/:agentId",
        method: RequestMethod.GET,
      },
      {
        path: "*projects/:projectSearchCriteria/agents/:agentId",
        method: RequestMethod.PATCH,
      },
    );
  }
}
