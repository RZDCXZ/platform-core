import {
  getAlbum,
  getChatTopic,
  getPod,
  getPodcast,
  getVirtualDeviceByGearId,
  changeVirtualDeviceChatMode as palChangeVirtualDeviceChatMode,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";
import { VirtualDeviceChatMode } from "@repo/shared-module/virtual-device/dto/change-chat-mode";

import { ChangeChatModeDto } from "./dto/change-chat-mode.dto";
import { ChatMode } from "./entities/chat-mode.entity";

@Injectable()
export class ChatModeService {
  async get(gearId: string) {
    const vdRes = await getVirtualDeviceByGearId({ path: { gearId } });
    const virtualDevice = vdRes.data;

    return ChatMode.transToInstance(virtualDevice);
  }

  /**
   * Change the chat type of a virtual device
   * @param gearId gear id
   * @param dto change virtual device chat type dto
   */
  async changeChatMode(gearId: string, dto: ChangeChatModeDto) {
    const vdRes = await getVirtualDeviceByGearId({ path: { gearId } });
    const virtualDevice = vdRes.data;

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
