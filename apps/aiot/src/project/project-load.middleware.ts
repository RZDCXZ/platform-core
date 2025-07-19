import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";

import { errCodes } from "../common/err-code";
import { Project } from "./entities/project.entity";
import { ProjectService } from "./project.service";

@Injectable()
export class LoadProjectMiddleware implements NestMiddleware {
  constructor(private readonly projectService: ProjectService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const projectSearchCriteria = req.params.projectSearchCriteria;
    let project: Project;

    if (projectSearchCriteria) {
      try {
        project = await this.projectService.get(projectSearchCriteria);
        lodash.set(req, "state.project", project);
      } catch (error) {
        // 处理查询项目失败的情况
        console.error("Error loading project:", error);
      }
    }

    if (!project) {
      throw new NotFoundException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `Project with ${
          isValidObjectId(projectSearchCriteria)
            ? `id ${projectSearchCriteria}`
            : projectSearchCriteria
        }  not found.`,
      });
    }
    next();
  }
}
