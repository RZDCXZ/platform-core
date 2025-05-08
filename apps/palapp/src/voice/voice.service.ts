import {
  getVirtualDevice,
  getVoice,
  listAccessPolicy,
  ListAccessPolicyData,
  listVoices,
  ListVoicesData,
} from "@haivivi/pal-sdk-ts-fetch";
import { HttpStatus, Injectable, NotFoundException } from "@nestjs/common";

import { errCodes } from "src/common";
import { SerialNumber } from "src/device";

import { PalAppListVoiceQuery as PalAppListVoiceQueryByPolicy } from "./dto/list-voice-by-policy.dto";
import { PalAppListVoiceQuery } from "./dto/list-voice.dto";
import { PalAppVoice } from "./entities/voice.entity";

export type ListVoiceResult = {
  list: PalAppVoice[];
  count?: number;
};

@Injectable()
export class VoiceService {
  async listByPolicy(
    query: PalAppListVoiceQueryByPolicy,
    ns: string,
  ): Promise<ListVoiceResult> {
    const { name_like: title, virtualDeviceId, ...rest } = query;
    const listQuery = {
      title,
      resourceType: "VOICE",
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
    } else {
      // 使用当前用户的scope过滤
      listQuery["scope"] = ns;
      listQuery["scopeLevel"] = "NAMESPACE";
    }

    const res = await listAccessPolicy({
      query: listQuery,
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

  async list(query: PalAppListVoiceQuery): Promise<ListVoiceResult> {
    const res = await listVoices({
      query: { ...query },
    } as ListVoicesData);
    const list = res.data.map((voice) => PalAppVoice.transToInstance(voice));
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
