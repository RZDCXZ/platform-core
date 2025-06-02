import {
  getVoice,
  listAccessPolicy,
  ListAccessPolicyData,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { PalAppListVoiceQuery } from "./dto/list-voice.dto";
import { PalAppVoice } from "./entities/voice.entity";

export type ListVoiceResult = {
  list: PalAppVoice[];
  count?: number;
};

@Injectable()
export class VoiceService {
  async list(
    query: PalAppListVoiceQuery,
    ns: string,
  ): Promise<ListVoiceResult> {
    const { characterId, ...rest } = query;
    const scopes = characterId
      ? [`CHARACTER:${characterId}`]
      : [`USER_SCOPE:${ns}`];
    const res = await listAccessPolicy({
      query: {
        scopes,
        resourceType: "VOICE",
        populate: true,
        ...rest,
      },
    } as ListAccessPolicyData);
    const list = res.data.map(({ voice }) =>
      PalAppVoice.transToInstance(voice),
    );
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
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
