import { VirtualDevice } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty } from "@nestjs/swagger";
import { VirtualDeviceChatMode } from "@repo/shared-module/virtual-device/dto/change-chat-mode";
import { IsEnum, IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

/**
 * 聊天模式
 */
export class ChatModeDoc {
  /**
   * 聊天模式
   */
  @IsNotEmpty()
  @IsEnum(VirtualDeviceChatMode)
  @ApiProperty({
    enum: VirtualDeviceChatMode,
    enumName: "VirtualDeviceChatMode",
    description: "聊天模式",
    required: true,
  })
  chatMode: VirtualDeviceChatMode;

  /**
   * 资源 ID
   */
  @IsOptional()
  @ApiProperty({
    description: "对应的聊天模式资源 ID",
    required: false,
    nullable: true,
  })
  @IsMongoId()
  resourceId: string | null;
}

export class ChatMode extends ChatModeDoc {
  static transToInstance(virtualDevice: VirtualDevice) {
    const entity = new ChatMode();

    if (virtualDevice.podId) {
      entity.chatMode = VirtualDeviceChatMode.POD;
      entity.resourceId = virtualDevice.podId;
    } else if (virtualDevice.podcastId) {
      entity.chatMode = VirtualDeviceChatMode.PODCAST;
      entity.resourceId = virtualDevice.podcastId;
    } else if (virtualDevice.playlistId) {
      entity.chatMode = VirtualDeviceChatMode.ALBUM;
      entity.resourceId = virtualDevice.playlistId;
    } else {
      entity.chatMode = VirtualDeviceChatMode.CHAT_TOPIC;
      if (virtualDevice.chatTopicId) {
        entity.resourceId = virtualDevice.chatTopicId;
      }
    }

    return entity;
  }
}
