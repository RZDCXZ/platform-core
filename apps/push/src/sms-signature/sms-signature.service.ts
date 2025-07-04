import { Injectable, PreconditionFailedException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateSMSSignatureDto } from "./dto/create-sms-signature.dto";
import { ListSMSSignatureQuery } from "./dto/list-sms-signature.dto";
import { UpdateSMSSignatureDto } from "./dto/update-sms-signature.dto";
import {
  SMSSignature,
  SMSSignatureDocument,
} from "./entities/sms-signature.entity";

@Injectable()
export class SMSSignatureService {
  constructor(
    @InjectModel(SMSSignature.name)
    private readonly SMSSignatureModel: Model<SMSSignatureDocument>,
  ) {}

  async create(
    createDto: CreateSMSSignatureDto,
  ): Promise<SMSSignatureDocument> {
    const created = new this.SMSSignatureModel(createDto);
    return created.save();
  }

  count(query: ListSMSSignatureQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.SMSSignatureModel.countDocuments(filter).exec();
  }

  list(query: ListSMSSignatureQuery): Promise<SMSSignatureDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.SMSSignatureModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(searchCriteria: string): Promise<SMSSignatureDocument | null> {
    return this.SMSSignatureModel.findById(searchCriteria).exec();
  }

  async update(
    id: string,
    updateDto: UpdateSMSSignatureDto,
  ): Promise<SMSSignatureDocument | null> {
    return this.SMSSignatureModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.SMSSignatureModel.findByIdAndUpdate(id, deleteDto).exec();
  }

  async restore(smsSignatureId: string) {
    const smsSignature = await this.SMSSignatureModel.findById(smsSignatureId);
    if (!smsSignature?.deleteBy || !smsSignature?.deleteAt) {
      throw new PreconditionFailedException({
        code: errCodes.SMS_SIGNATURE_CANNOT_RESTORE,
        message: `SMSSignature ${smsSignatureId} is not deleted and cannot be restored.`,
        details: [
          {
            field: "smsSignatureId",
            message: `SMSSignature ${smsSignatureId} is not in a deleted state.`,
          },
        ],
      });
    }
    return this.SMSSignatureModel.findByIdAndUpdate(
      smsSignatureId,
      {
        $unset: {
          deleteBy: 1,
          deleteAt: 1,
        },
      },
      { new: true },
    ).exec();
  }
}
