import {
  ListVoicesRequest,
  CoreAPIClient as PalCoreAPIClient,
} from '@haivivi/pal-sdk-ts';
import { Inject, Injectable } from '@nestjs/common';

import { PalAppListVoiceQuery } from './dto/list-voice.dto';
import { PalAppVoice } from './entities/voice.entity';

export type ListVoiceResult = {
  list: PalAppVoice[];
  count: number;
};

@Injectable()
export class VoiceService {
  constructor(
    @Inject('PAL_CLIENT') private readonly palClient: PalCoreAPIClient,
  ) {}

  async list(query: PalAppListVoiceQuery): Promise<ListVoiceResult> {
    const res = await this.palClient.listVoices({
      ...query,
    } as ListVoicesRequest);
    const list = res.data.map((voice) => PalAppVoice.transToInstance(voice));
    const count = res.headers['x-total-count'];
    return { list, count };
  }

  async get(id: string): Promise<PalAppVoice> {
    const res = await this.palClient.getVoice({
      voiceId: id,
    });
    return PalAppVoice.transToInstance(res.data);
  }
}
