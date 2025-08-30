import {
  applyDecorators,
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
  UseGuards,
} from "@nestjs/common";
import { get } from "lodash";

import { errCodes } from "src/common";

import { Project } from "./entities/project.entity";

export enum ProjectGuardModule {
  DELIVERY_RECORD = "DELIVERY_RECORD",
  DEVICE = "DEVICE",
  MESSAGE = "MESSAGE",
  PROVIDER = "PROVIDER",
  RECIPIENT = "RECIPIENT",
  SMS_TEMPLATE = "SMS_TEMPLATE",
  SMS_SIGNATURE = "SMS_SIGNATURE",
}

type ProjectGuardOptions = {
  module: ProjectGuardModule;
  checkDeleted?: boolean;
};

@Injectable()
export class ProjectGuard implements CanActivate {
  private options: ProjectGuardOptions;
  constructor(options: ProjectGuardOptions) {
    this.options = options;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const project: Project | undefined = get(request, "state.project");

    if (this.options.checkDeleted && project?.deleteAt) {
      throw new BadRequestException({
        code: errCodes.PROJECT_DELETED,
        message: `Project ${project.id} is deleted`,
        details: [
          {
            field: "projectId",
            message: `Project ${project.id} is deleted`,
          },
        ],
      });
    }

    let projectId: string | undefined;
    const errorFields: string[] = [];
    switch (this.options.module) {
      case ProjectGuardModule.DEVICE: {
        projectId = request.body.projectId;
        if (!projectId) {
          const device = get(request, "state.device");
          projectId = device?.project?.id;
        }

        if (request.body.providerId) {
          const provider = get(request, "state.provider");
          if (provider.project.id !== projectId) {
            errorFields.push("providerId");
          }
        }

        break;
      }
      case ProjectGuardModule.SMS_TEMPLATE: {
        projectId = request.body.projectId;
        if (!projectId) {
          const smsTemplate = get(request, "state.smsTemplate");
          projectId = smsTemplate?.project?.id;
        }

        if (request.body.providerId) {
          const provider = get(request, "state.provider");
          if (provider.project.id !== projectId) {
            errorFields.push("providerId");
          }
        }
        // 校验 smsSignature 是否属于 projectId
        if (request.body.smsSignatureId && projectId) {
          const smsSignature = get(request, "state.smsSignature");
          if (smsSignature?.project?.id !== projectId) {
            errorFields.push("smsSignatureId");
          }
        }

        break;
      }
      case ProjectGuardModule.SMS_SIGNATURE: {
        projectId = request.body.projectId;
        if (!projectId) {
          const smsSignature = get(request, "state.smsSignature");
          projectId = smsSignature?.project?.id;
        }

        if (request.body.providerId) {
          const provider = get(request, "state.provider");
          if (provider.project.id !== projectId) {
            errorFields.push("providerId");
          }
        }

        break;
      }
      default:
        break;
    }

    if (errorFields.length > 0) {
      throw new BadRequestException({
        code: errCodes.PROJECT_NOT_MATCH,
        message: `Project ${projectId} not match`,
        details: errorFields.map((field) => ({
          field,
          message: `Project ${projectId} not match`,
        })),
      });
    }
    return true;
  }
}

export function WithProjectGuard({
  module,
  checkDeleted = true,
}: ProjectGuardOptions): MethodDecorator {
  return applyDecorators(
    UseGuards(
      new ProjectGuard({
        module,
        checkDeleted,
      }),
    ),
  );
}
