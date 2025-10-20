import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { IncrementCounterDto } from "./dto/increment-counter.dto";
import { Counter, CounterDocument } from "./entities/counter.entity";

@Injectable()
export class CounterService {
  constructor(
    @InjectModel(Counter.name)
    private readonly counterModel: Model<CounterDocument>,
  ) {}

  async incrementCounter({ name }: IncrementCounterDto): Promise<number> {
    const updatedCounter = await this.counterModel
      .findOneAndUpdate(
        { name },
        { $inc: { count: 1 } },
        {
          new: true,
          upsert: true,
        },
      )
      .exec();
    return updatedCounter.count;
  }

  async getCounter({ name }: IncrementCounterDto): Promise<number> {
    const counter = await this.counterModel.findOne({ name });
    return counter?.count ?? 0;
  }

  async conditionalIncrement({
    name,
    expectedCount,
  }: {
    name: string;
    expectedCount: number;
  }): Promise<void> {
    await this.counterModel.findOneAndUpdate(
      { name, count: expectedCount }, // 只在 count 匹配时更新
      { $inc: { count: 1 } },
      { new: true }, // 返回更新后的文档
    );
  }
}
