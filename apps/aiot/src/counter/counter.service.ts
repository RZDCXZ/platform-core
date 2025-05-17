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
}
