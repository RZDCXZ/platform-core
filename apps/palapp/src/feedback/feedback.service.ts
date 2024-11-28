import {
  CreateFeedbackDto,
  ListFeedbackRequest,
  CoreAPIClient as PalCoreAPIClient,
} from '@haivivi/pal-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';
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
  constructor(
    @Inject('PAL_CLIENT') private readonly palClient: PalCoreAPIClient,
  ) {}

  async list(
    uid: string,
    query: PalAppFeedbackQuery,
  ): Promise<ListFeedbackResult> {
    const { _sort, createAt_gt, createAt_lt, ...rest } = query;

    const res = await this.palClient.listFeedback({
      uid,
      ...(query && { _sort: _sort as ListFeedbackRequest.Sort }),
      ...(createAt_gt && { createAt_gt: dayjs(createAt_gt).toISOString() }),
      ...(createAt_lt && { createAt_lt: dayjs(createAt_lt).toISOString() }),
      ...rest,
    } as ListFeedbackRequest);

    const list = res.data.map((item) => PalAppFeedback.transToInstance(item));
    const count = res.headers['x-total-count'];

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

    const res = await this.palClient.createFeedback({
      body,
    });

    return PalAppFeedback.transToInstance(res.data);
  }
}
