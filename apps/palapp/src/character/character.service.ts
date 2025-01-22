import {
  CharacterType,
  getCharacter,
  getVirtualDevice,
  listAccessPolicy,
  ListAccessPolicyData,
  listCharacters,
  ListCharactersData,
} from '@haivivi/pal-sdk-ts-fetch';
import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';

import { errCodes } from 'src/common';
import { SerialNumber } from 'src/device';

import { PalAppListCharacterQuery as PalAppListCharacterQueryByPolicy } from './dto/list-character-by-policy.dto';
import { PalAppListCharacterQuery } from './dto/list-character.dto';
import { PalAppCharacter } from './entities/character.entity';

export type ListCharacterResult = {
  list: PalAppCharacter[];
  count: number;
};

const buildFiltersQuery = (type: CharacterType, tagIds: string[]) => {
  if (!type && !tagIds) {
    return;
  }
  const filters = {};
  if (type) {
    filters['$all'] = `type:${type}`;
  }
  if (tagIds) {
    filters['$in'] = Array.isArray(tagIds)
      ? tagIds.map((tagId) => `tagId:${tagId}`)
      : `tagId:${tagIds}`;
  }
  return JSON.stringify(filters);
};

@Injectable()
export class CharacterService {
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
      resourceType: 'CHARACTER',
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
              field: 'virtualDeviceId',
              message: `VirtualDevice ${virtualDeviceId} not found.`,
            },
          ],
        });
      }
      const virtualDevice = virtualDeviceResult.data;
      const { gearId, deviceSn } = virtualDevice;
      // 使用virtualDevice的gearId过滤
      if (gearId) {
        listQuery['scope'] = gearId;
        listQuery['scopeLevel'] = 'DEVICE';
      } else if (deviceSn) {
        // 使用deviceSn的series过滤
        const series = SerialNumber.decodeSn(deviceSn).model;
        listQuery['scope'] = series;
        listQuery['scopeLevel'] = 'DEVICE_SERIES';
      }
    } else if (series) {
      // 使用查询参数中的series过滤
      listQuery['scope'] = series;
      listQuery['scopeLevel'] = 'DEVICE_SERIES';
    } else {
      // 使用当前用户的scope过滤
      listQuery['scope'] = ns;
      listQuery['scopeLevel'] = 'NAMESPACE';
    }

    const res = await listAccessPolicy({
      query: listQuery,
    } as ListAccessPolicyData);
    const list = res.data.map(({ character }) =>
      PalAppCharacter.transToInstance(character),
    );
    const count = Number(res.response.headers.get('x-total-count'));
    return { list, count };
  }

  async getByPolicy(characterId: string, ns: string): Promise<PalAppCharacter> {
    // 检查访问权限
    const listQuery: ListAccessPolicyData = {
      query: {
        resourceType: 'CHARACTER',
        enablePopulate: true,
        resource: characterId,
        scope: [ns],
        scopeLevel: 'NAMESPACE',
      },
    };

    // 检查访问权限
    const policyResult = await listAccessPolicy(listQuery);

    if (!policyResult.data.length) {
      throw new NotFoundException({
        code: errCodes.CHARACTER_NOT_FOUND,
        message: `Character ${characterId} not found or no access.`,
        details: [
          {
            field: 'characterId',
            message: `Character ${characterId} not found or no access.`,
          },
        ],
      });
    }

    // 使用 policy 返回的 character 数据
    const { character } = policyResult.data[0];
    return PalAppCharacter.transToInstance(character);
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
    const count = Number(res.response.headers.get('x-total-count'));
    return { list, count };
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
