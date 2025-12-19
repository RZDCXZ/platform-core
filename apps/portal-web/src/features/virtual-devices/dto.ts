import type { VirtualDeviceWithChar } from "./type";
import type { VirtualDeviceWithChar as BaseVirtualDeviceWithChar } from "@haivivi/pal-sdk-ts-fetch";

export function toVirtualDeviceWithChar(
  virtualDeviceWithChar: BaseVirtualDeviceWithChar,
): VirtualDeviceWithChar {
  return {
    gender: virtualDeviceWithChar.gender,
    character: virtualDeviceWithChar.character,
    uid: virtualDeviceWithChar.uid,
    userScope: virtualDeviceWithChar.userScope,
    avatar: virtualDeviceWithChar.avatar,
    bindAt: virtualDeviceWithChar.bindAt,
    characterId: virtualDeviceWithChar.characterId,
    chatSettings: virtualDeviceWithChar.chatSettings,
    privacySettings: virtualDeviceWithChar.privacySettings,
    child: virtualDeviceWithChar.child,
    familyMembers: virtualDeviceWithChar.familyMembers,
    miTheory: virtualDeviceWithChar.miTheory,
    jungTheory: virtualDeviceWithChar.jungTheory,
    name: virtualDeviceWithChar.name,
    presetPrompts: virtualDeviceWithChar.presetPrompts,
    prompt: virtualDeviceWithChar.prompt,
    story: virtualDeviceWithChar.story,
    voiceId: virtualDeviceWithChar.voiceId,
    gearId: virtualDeviceWithChar.gearId,
    deviceSn: virtualDeviceWithChar.deviceSn,
    lastUsedAt: virtualDeviceWithChar.lastUsedAt,
    chatMilliSec: virtualDeviceWithChar.chatMilliSec,
    chatCount: virtualDeviceWithChar.chatCount,
    id: virtualDeviceWithChar.id,
    chatTopicId: virtualDeviceWithChar.chatTopicId,
    podId: virtualDeviceWithChar.podId,
    podcastId: virtualDeviceWithChar.podcastId,
    playlistId: virtualDeviceWithChar.playlistId,
    createAt: virtualDeviceWithChar.createAt,
    updateAt: virtualDeviceWithChar.updateAt,
    createBy: virtualDeviceWithChar.createBy,
    updateBy: virtualDeviceWithChar.updateBy,
  };
}
