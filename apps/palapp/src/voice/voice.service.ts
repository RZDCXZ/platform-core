import {
  getVoice,
  listVoices,
  ListVoicesData,
} from '@haivivi-platform/pal-sdk-ts';
import { Injectable } from '@nestjs/common';

import { PalAppListVoiceQuery } from './dto/list-voice.dto';
import { PalAppVoice } from './entities/voice.entity';

export type ListVoiceResult = {
  list: PalAppVoice[];
  count: number;
};

@Injectable()
export class VoiceService {
  async list(query: PalAppListVoiceQuery): Promise<ListVoiceResult> {
    const res = await listVoices({
      query: { ...query },
    } as ListVoicesData);
    const list = res.data.map((voice) => PalAppVoice.transToInstance(voice));
    const count = Number(res.response.headers.get('x-total-count'));
    return { list, count };
  }

  async get(id: string): Promise<PalAppVoice> {
    const res = await getVoice({
      path: {
        voiceId: id,
      },
    });
    return PalAppVoice.transToInstance(res.data);
  }
}
