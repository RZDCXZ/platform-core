import {
  CharacterType,
  getCharacter,
  getVirtualDevice,
  listAccessPolicy,
  ListAccessPolicyData,
  listCharacters,
  ListCharactersData,
} from "@haivivi/pal-sdk-ts-fetch";
import { HttpStatus, Injectable, NotFoundException } from "@nestjs/common";

import { ChatTopicService, PalAppChatTopic } from "src/chat-topic";
import { errCodes } from "src/common";
import { SerialNumber } from "src/device";
import { VirtualDeviceService } from "src/virtual-device";

import { PalAppListCharacterQuery as PalAppListCharacterQueryByPolicy } from "./dto/list-character-by-policy.dto";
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

const buildFiltersQuery = (type: CharacterType, tagIds: string[]) => {
  if (!type && !tagIds) {
    return;
  }
  const filters = {};
  if (type) {
    filters["$all"] = `type:${type}`;
  }
  if (tagIds) {
    filters["$in"] = Array.isArray(tagIds)
      ? tagIds.map((tagId) => `tagId:${tagId}`)
      : `tagId:${tagIds}`;
  }
  return JSON.stringify(filters);
};

@Injectable()
export class CharacterService {
  constructor(
    private readonly virtualDeviceService: VirtualDeviceService,
    private readonly chatTopicService: ChatTopicService,
  ) {}
  async listByPolicy(
    query: PalAppListCharacterQueryByPolicy,
    ns: string,
  ): Promise<ListCharacterResult> {
    const {
      type,
      tagIds,
      name_like: title,
      virtualDeviceId,
      series,
      ...rest
    } = query;
    const filters = buildFiltersQuery(type, tagIds);
    const listQuery = {
      title,
      filters,
      resourceType: "CHARACTER",
      enablePopulate: true,
      ...rest,
    };

    if (virtualDeviceId) {
      const virtualDeviceResult = await getVirtualDevice({
        path: { virtualDeviceId },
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

      let hasDevicePolicy = !!gearId && !!deviceSn;

      if (hasDevicePolicy) {
        const [gp, sp] = await Promise.all([
          // 使用virtualDevice的gearId过滤
          listAccessPolicy({
            query: {
              scope: [gearId],
              scopeLevel: "DEVICE",
              _limit: 1,
            },
          }),
          // 使用deviceSn的series过滤
          listAccessPolicy({
            query: {
              scope: [SerialNumber.decodeSn(deviceSn).model.toString()],
              scopeLevel: "DEVICE_SERIES",
              _limit: 1,
            },
          }),
        ]);
        if (gp.data.length > 0) {
          listQuery["scope"] = gearId;
          listQuery["scopeLevel"] = "DEVICE";
        } else if (sp.data.length > 0) {
          listQuery["scope"] = SerialNumber.decodeSn(deviceSn).model.toString();
          listQuery["scopeLevel"] = "DEVICE_SERIES";
        } else {
          hasDevicePolicy = false;
        }
      }

      if (!hasDevicePolicy) {
        // 使用当前用户的scope过滤
        listQuery["scope"] = ns;
        listQuery["scopeLevel"] = "NAMESPACE";
      }
    } else if (series) {
      // 使用查询参数中的series过滤
      listQuery["scope"] = series;
      listQuery["scopeLevel"] = "DEVICE_SERIES";
    } else {
      // 使用当前用户的scope过滤
      listQuery["scope"] = ns;
      listQuery["scopeLevel"] = "NAMESPACE";
    }

    const res = await listAccessPolicy({
      query: listQuery,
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

  async list(query: PalAppListCharacterQuery): Promise<ListCharacterResult> {
    const { type, ...rest } = query;
    const res = await listCharacters({
      query: {
        ...rest,
        type: type,
      },
    } as ListCharactersData);
    const list = res.data.map((character) =>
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

  async getCharacterChatTopics(
    id: string,
  ): Promise<ListCharacterChatTopicResult> {
    const accessPoliciesRes = await listAccessPolicy({
      query: {
        scope: [id],
        scopeLevel: "CHARACTER",
        resourceType: "CHAT_TOPIC",
        enablePopulate: true,
      },
    });

    const list = accessPoliciesRes.data.map(({ chatTopic }) => chatTopic);
    const count = Number(
      accessPoliciesRes.response.headers.get("x-total-count"),
    );
    return {
      list,
      count,
    };
  }
}
