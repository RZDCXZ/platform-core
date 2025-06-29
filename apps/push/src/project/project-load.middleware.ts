import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";

import { errCodes } from "../common/err-code";
import { Project } from "./entities/project.entity";
import { ProjectService } from "./project.service";

@Injectable()
export class LoadProjectMiddleware implements NestMiddleware {
  constructor(private readonly projectService: ProjectService) {}

  getSearchCriteria(req: Request): string | undefined {
    const match = req.originalUrl.match(/project\/([^\/]+)/);
    return match && match[1] ? decodeURIComponent(match[1]) : undefined;
  }

  async use(req: Request, _res: Response, next: NextFunction) {
    const searchCriteria = req.body.projectId || this.getSearchCriteria(req);
    let project: Project | undefined;
    if (searchCriteria) {
      try {
        project = (await this.projectService.getByIdOrProjectKey(
          searchCriteria,
        )) as Project;
        lodash.set(req, "state.project", project);
      } catch (error) {
        // 处理查询项目失败的情况
        console.error("Error loading project:", error);
      }

      if (!project) {
        throw new NotFoundException({
          code: errCodes.PROJECT_NOT_FOUND,
          message: `Project ${searchCriteria} not found.`,
          details: [
            {
              field: "projectId",
              message: `Project ${searchCriteria} not found.`,
            },
          ],
        });
      }
    }
    next();
  }
}
