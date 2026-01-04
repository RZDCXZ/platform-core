import {
  getAlbum,
  getChatTopic,
  getPod,
  getPodcast,
  getVirtualDeviceByGearId,
  changeVirtualDeviceChatMode as palChangeVirtualDeviceChatMode,
  VirtualDevice,
} from "@haivivi/pal-sdk-ts-fetch";
import { ForbiddenException, Injectable } from "@nestjs/common";
import { VirtualDeviceChatMode } from "@repo/shared-module/virtual-device/dto/change-chat-mode";

import { errCodes } from "src/common";

import { ChangeChatModeDto } from "./dto/change-chat-mode.dto";
import { ChatMode } from "./entities/chat-mode.entity";

@Injectable()
export class ChatModeService {
  async get(gearId: string) {
    try {
      const vdRes = await getVirtualDeviceByGearId({ path: { gearId } });
      const virtualDevice = vdRes.data;
      return ChatMode.transToInstance(virtualDevice);
    } catch {
      throw new ForbiddenException({
        code: errCodes.VIRTUAL_DEVICE_NOT_BIND,
        message: `Gear ${gearId} is not bound to any user.`,
        details: [
          {
            field: "gearId",
            message: `Gear ${gearId} is not bound to any user.`,
          },
        ],
      });
    }
  }

  /**
   * Change the chat type of a virtual device
   * @param gearId gear id
   * @param dto change virtual device chat type dto
   */
  async changeChatMode(gearId: string, dto: ChangeChatModeDto) {
    let virtualDevice: VirtualDevice;
    try {
      const vdRes = await getVirtualDeviceByGearId({ path: { gearId } });
      virtualDevice = vdRes.data;
    } catch {
      throw new ForbiddenException({
        code: errCodes.VIRTUAL_DEVICE_NOT_BIND,
        message: `Gear ${gearId} is not bound to any user.`,
        details: [
          {
            field: "gearId",
            message: `Gear ${gearId} is not bound to any user.`,
          },
        ],
      });
    }

    const { chatMode, resourceId } = dto;
    if (chatMode === VirtualDeviceChatMode.CHAT_TOPIC && resourceId) {
      await getChatTopic({
        path: {
          chatTopicId: resourceId,
        },
      });
    }
    if (chatMode === VirtualDeviceChatMode.POD && resourceId) {
      await getPod({
        path: {
          searchCriteria: resourceId,
        },
      });
    }
    if (chatMode === VirtualDeviceChatMode.PODCAST && resourceId) {
      await getPodcast({
        path: {
          podcastId: resourceId,
        },
      });
    }
    if (chatMode === VirtualDeviceChatMode.ALBUM && resourceId) {
      await getAlbum({
        path: {
          albumId: resourceId,
        },
      });
    }

    const result = await palChangeVirtualDeviceChatMode({
      path: {
        virtualDeviceId: virtualDevice.id,
      },
      body: { chatMode, id: resourceId || undefined },
    });

    return ChatMode.transToInstance(result.data);
  }
}
