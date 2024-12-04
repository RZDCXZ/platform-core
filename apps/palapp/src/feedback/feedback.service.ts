import {
  createFeedback,
  CreateFeedbackDto,
  listFeedback,
  ListFeedbackData,
} from '@haivivi-platform/pal-sdk-ts';
import { Injectable } from '@nestjs/common';
import dayjs from 'dayjs';

import { PalAppCreateFeedbackDto } from './dto/create-feedback.dto';
import { PalAppFeedbackQuery } from './dto/list-feedback.dto';
import { PalAppFeedback } from './entities/feedback.entity';

export type ListFeedbackResult = {
  list: PalAppFeedback[];
  count: number;
};

@Injectable()
export class FeedbackService {
  async list(
    uid: string,
    query: PalAppFeedbackQuery,
  ): Promise<ListFeedbackResult> {
    const { _sort, createAt_gt, createAt_lt, ...rest } = query;

    const res = await listFeedback({
      query: {
        uid,
        ...(_sort && { _sort: _sort }),
        ...(createAt_gt && { createAt_gt: dayjs(createAt_gt).toISOString() }),
        ...(createAt_lt && { createAt_lt: dayjs(createAt_lt).toISOString() }),
        ...rest,
      },
    } as ListFeedbackData);

    const list = res.data.map((item) => PalAppFeedback.transToInstance(item));
    const count = Number(res.response.headers.get('x-total-count'));

    return { list, count };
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
