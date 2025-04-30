import {
  BadRequestException,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { changeProjectDto } from "src/common/change-project-dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { ProjectService } from "src/project/project.service";
import { ProviderService } from "src/provider/provider.service";

import { CreateSMSTemplateDto } from "./dto/create-sms-template.dto";
import { ListSMSTemplateQuery } from "./dto/list-sms-template.dto";
import { UpdateSMSTemplateDto } from "./dto/update-sms-template.dto";
import {
  SMSTemplate,
  SMSTemplateDocument,
} from "./entities/sms-template.entity";

@Injectable()
export class SMSTemplateService {
  constructor(
    @InjectModel(SMSTemplate.name)
    private readonly SMSTemplateModel: Model<SMSTemplateDocument>,
    private readonly projectService: ProjectService,
    private readonly providerService: ProviderService,
  ) {}

  async checkParams(
    dto: CreateSMSTemplateDto | UpdateSMSTemplateDto,
    id?: string,
  ) {
    if (dto.projectId) {
      const project = await this.projectService.get(dto.projectId);
      if (!project) {
        throw new BadRequestException({
          code: errCodes.PROJECT_NOT_FOUND,
          message: `Project ${dto.projectId} not found.`,
          details: [
            {
              field: "projectId",
              message: `Project ${dto.projectId} not found.`,
            },
          ],
        });
      }

      if (project.deleteAt) {
        throw new BadRequestException({
          code: errCodes.PROJECT_DELETED,
          message: `Project ${dto.projectId} is deleted`,
          details: [
            {
              field: "projectId",
              message: `Project ${dto.projectId} is deleted`,
            },
          ],
        });
      }
    }

    let projectId = dto.projectId;
    if (id && !projectId) {
      const smsTemplate = await this.get(id);
      projectId = smsTemplate?.project.id;
    }

    if (dto.providerId) {
      const provider = await this.providerService.get(dto.providerId);
      if (!provider) {
        throw new BadRequestException({
          code: errCodes.PROVIDER_NOT_FOUND,
          message: `Provider ${dto.providerId} not found.`,
          details: [
            {
              field: "providerId",
              message: `Provider ${dto.providerId} not found.`,
            },
          ],
        });
      }
      if (provider.project.id !== projectId) {
        throw new BadRequestException({
          code: errCodes.PROJECT_NOT_MATCH,
          message: `Provider(providerId: ${provider.id})'s projectId ${provider.project.id} is not match with smsTemplate's projectId ${projectId}`,
          details: [
            {
              field: "providerId",
              message: `Provider(providerId: ${provider.id})'s projectId ${provider.project.id} is not match with smsTemplate's projectId ${projectId}`,
            },
          ],
        });
      }
    }
  }

  async create(createDto: CreateSMSTemplateDto): Promise<SMSTemplateDocument> {
    await this.checkParams(createDto);
    const created = new this.SMSTemplateModel(changeProjectDto(createDto));
    return created.save();
  }

  count(query: ListSMSTemplateQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeProjectDto(query));
    return this.SMSTemplateModel.countDocuments(filter).exec();
  }

  list(query: ListSMSTemplateQuery): Promise<SMSTemplateDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeProjectDto(query));
    return this.SMSTemplateModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(searchCriteria: string): Promise<SMSTemplateDocument | null> {
    return this.SMSTemplateModel.findById(searchCriteria).exec();
  }

  async update(
    id: string,
    updateDto: UpdateSMSTemplateDto,
  ): Promise<SMSTemplateDocument | null> {
    await this.checkParams(updateDto, id);
    console.log(changeProjectDto(updateDto));
    return this.SMSTemplateModel.findByIdAndUpdate(
      id,
      changeProjectDto(updateDto),
      {
        new: true,
      },
    ).exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.SMSTemplateModel.findByIdAndUpdate(id, deleteDto).exec();
  }

  async restore(smsTemplateId: string) {
    const smsTemplate = await this.SMSTemplateModel.findById(smsTemplateId);
    if (!smsTemplate) {
      throw new NotFoundException({
        code: errCodes.SMS_TEMPLATE_NOT_FOUND,
        message: `SMSTemplate ${smsTemplateId} not found.`,
        details: [
          {
            field: "smsTemplateId",
            message: `SMSTemplate ${smsTemplateId} not found.`,
          },
        ],
      });
    }
    if (!smsTemplate?.deleteBy || !smsTemplate?.deleteAt) {
      throw new PreconditionFailedException({
        code: errCodes.SMS_TEMPLATE_CANNOT_RESTORE,
        message: `SMSTemplate ${smsTemplateId} is not deleted and cannot be restored.`,
        details: [
          {
            field: "smsTemplateId",
            message: `SMSTemplate ${smsTemplateId} is not in a deleted state.`,
          },
        ],
      });
    }
    return this.SMSTemplateModel.findByIdAndUpdate(
      smsTemplateId,
      {
        $unset: { deleteBy: 1, deleteAt: 1 },
      },
      { new: true },
    ).exec();
  }
}
