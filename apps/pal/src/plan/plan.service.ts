import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreatePlanDto } from "./dto/create-plan.dto";
import { ListPlanQuery } from "./dto/list-plan.dto";
import { UpdatePlanDto } from "./dto/update-plan.dto";
import { Plan, PlanDocument } from "./entities/plan.entity";

const changeDto = (obj: CreatePlanDto | UpdatePlanDto) => {
  const { channelItems, ...rest } = obj;
  return {
    ...rest,
    ...(channelItems && {
      channelItems,
      channels: channelItems.map((item) => item.channel),
    }),
  };
};

@Injectable()
export class PlanService {
  constructor(
    @InjectModel(Plan.name) private readonly planModel: Model<PlanDocument>,
  ) {}

  create(createDto: CreatePlanDto) {
    const createdPlan = new this.planModel(changeDto(createDto));
    return createdPlan.save();
  }

  count(query: ListPlanQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.planModel.countDocuments(filter).exec();
  }

  list(query: ListPlanQuery): Promise<PlanDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.planModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<PlanDocument> {
    return this.planModel.findById(id).exec();
  }

  update(id: string, updateDto: UpdatePlanDto): Promise<PlanDocument> {
    return this.planModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();
  }

  delete(id: string) {
    return this.planModel.findByIdAndDelete(id).exec();
  }
}
