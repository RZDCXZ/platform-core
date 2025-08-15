import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { CreateFeedbackDto } from "@repo/shared-module/feedback/dto/create-feedback.dto";
import { ListFeedbackQuery } from "@repo/shared-module/feedback/dto/list-feedback.dto";
import { UpdateFeedbackDto } from "@repo/shared-module/feedback/dto/update-feedback.dto";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { UserService } from "src/user";
import { PalUser } from "src/user/entities/user.entity";

import { Feedback, FeedbackDocument } from "./entities/feedback.entity";

@Injectable()
export class FeedbackService {
  constructor(
    @InjectModel(Feedback.name)
    private readonly feedbackModel: Model<FeedbackDocument>,
    private readonly userService: UserService,
  ) {}

  async create(createDto: CreateFeedbackDto) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.uid);
    } catch (error) {
      console.error(
        "Error retrieving user scope during feedback creation:",
        error,
      );
    }
    const createdFeedback = new this.feedbackModel({
      ...createDto,
      userScope: user?.scope,
    });

    return await createdFeedback.save();
  }

  count(query: ListFeedbackQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.feedbackModel.countDocuments(filter).exec();
  }

  list(query: ListFeedbackQuery): Promise<FeedbackDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.feedbackModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<FeedbackDocument> {
    return this.feedbackModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateFeedbackDto,
  ): Promise<FeedbackDocument> {
    try {
      if (updateDto.uid) {
        const user = await this.userService.get(updateDto.uid);
        updateDto["userScope"] = user.scope;
      }
    } catch (error) {
      console.error(
        "Error retrieving user scope during feedback update:",
        error,
      );
    }
    return this.feedbackModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.feedbackModel.findByIdAndDelete(id).exec();
  }
}
