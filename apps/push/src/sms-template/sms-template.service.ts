import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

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
  ) {}

  async create(createDto: CreateSMSTemplateDto): Promise<SMSTemplateDocument> {
    const created = new this.SMSTemplateModel(createDto);
    return created.save();
  }

  count(query: ListSMSTemplateQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.SMSTemplateModel.countDocuments(filter).exec();
  }

  list(query: ListSMSTemplateQuery): Promise<SMSTemplateDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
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
    return this.SMSTemplateModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();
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
        $unset: {
          deleteBy: 1,
          deleteAt: 1,
        },
      },
      { new: true },
    ).exec();
  }
  /**
   * 检查短信模板ID是否属于项目
   * @param projectId
   * @param templateId
   * @returns
   */
  async checkTemplateIdByProjectId(projectId: string, templateId: string) {
    const exists = await this.SMSTemplateModel.exists({
      _id: templateId,
      projectId: projectId,
      deleteBy: { $exists: false },
    });
    return !!exists;
  }
}
