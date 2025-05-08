import {
  createFeedback,
  CreateFeedbackDto,
  listFeedback,
  ListFeedbackData,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { PalAppCreateFeedbackDto } from "./dto/create-feedback.dto";
import { PalAppFeedbackQuery } from "./dto/list-feedback.dto";
import { PalAppFeedback } from "./entities/feedback.entity";

export type ListFeedbackResult = {
  list: PalAppFeedback[];
  count?: number;
};

@Injectable()
export class FeedbackService {
  async list(
    uid: string,
    query: PalAppFeedbackQuery,
  ): Promise<ListFeedbackResult> {
    const { _sort, ...rest } = query;

    const res = await listFeedback({
      query: {
        uid,
        ...(_sort && { _sort: _sort }),
        ...rest,
      },
    } as ListFeedbackData);

    const list = res.data.map((item) => PalAppFeedback.transToInstance(item));
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
  }

  async create(
    uid: string,
    createDto: PalAppCreateFeedbackDto,
  ): Promise<PalAppFeedback> {
    const body: CreateFeedbackDto = {
      uid,
      ...createDto,
    };

    const res = await createFeedback({
      body,
    });

    return PalAppFeedback.transToInstance(res.data);
  }
}
