import {
  getCharacter,
  getVirtualDevice,
  listAccessPolicy,
  ListAccessPolicyData,
} from "@haivivi/pal-sdk-ts-fetch";
import { HttpStatus, Injectable, NotFoundException } from "@nestjs/common";

import { ChatTopicService, PalAppChatTopic } from "src/chat-topic";
import { errCodes } from "src/common";
import { SerialNumber } from "src/device";
import { VirtualDeviceService } from "src/virtual-device";

import { PalAppListCharacterQuery } from "./dto/list-character.dto";
import { PalAppCharacter } from "./entities/character.entity";

export type ListCharacterResult = {
  list: PalAppCharacter[];
  count: number;
};

export type ListCharacterChatTopicResult = {
  list: PalAppChatTopic[];
  count: number;
};

@Injectable()
export class CharacterService {
  constructor(
    private readonly virtualDeviceService: VirtualDeviceService,
    private readonly chatTopicService: ChatTopicService,
  ) {}

  async list(
    query: PalAppListCharacterQuery,
    scope: string,
    uid: string,
  ): Promise<ListCharacterResult> {
    const { type, series, virtualDeviceId, figurine, ...rest } = query;
    const scopes: string[] = [];
    let seriesArray = series;
    if (typeof series === "number") {
      seriesArray = [series];
    }
    if (seriesArray?.length) {
      scopes.push(...seriesArray.map((v) => `DEVICE_SERIES_CODE:${v}`));
    } else if (virtualDeviceId) {
      const virtualDeviceResult = await getVirtualDevice({
        path: { searchCriteria: virtualDeviceId },
      });
      if (virtualDeviceResult.response.status !== HttpStatus.OK) {
        throw new NotFoundException({
          code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
          message: `VirtualDevice ${virtualDeviceId} not found.`,
          details: [
            {
              field: "virtualDeviceId",
              message: `VirtualDevice ${virtualDeviceId} not found.`,
            },
          ],
        });
      }
      const virtualDevice = virtualDeviceResult.data;
      const { gearId, deviceSn } = virtualDevice;
      gearId && scopes.push(`DEVICE:${gearId}`);
      deviceSn &&
        scopes.push(
          `DEVICE_SERIES_CODE:${SerialNumber.decodeSn(deviceSn).model.toString()}`,
        );
    }
    scopes.push(`USER_SCOPE:${scope}`);
    scopes.push(`USER:${uid}`);
    const resourceType = figurine ? "CHARACTER_FIGURINE" : "CHARACTER";
    const res = await listAccessPolicy({
      query: {
        scopes,
        ...(type && { filters: `type:${type}` }),
        resourceType,
        ...rest,
        populate: true,
      },
    } as ListAccessPolicyData);
    const list = res.data.map(({ character }) =>
      PalAppCharacter.transToInstance(character),
    );
    const count = Number(res.response.headers.get("x-total-count"));
    return {
      list,
      count,
    };
  }

  async get(id: string): Promise<PalAppCharacter> {
    const res = await getCharacter({
      path: {
        characterId: id,
      },
    });
    return PalAppCharacter.transToInstance(res.data);
  }
}
