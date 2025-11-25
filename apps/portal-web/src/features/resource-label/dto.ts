import type { ResourceLabel } from "./types";
import type { ResourceLabel as BaseResourceLabel } from "@haivivi/portal-sdk-ts-fetch";

/**
 * 转换标签
 * @param resource - 标签
 * @returns 标签
 */
export function toResourceLabel(resource: BaseResourceLabel): ResourceLabel {
  return {
    id: resource.id,
    name: resource.name,
    key: resource.key,
    description: resource.description,
    color: resource.color,
    resourceCount: resource.resourceCount,
    partner: resource.partner,
    createAt: resource.createAt,
    updateAt: resource.updateAt,
  };
}

export enum PresetLabelKey {
  CHARACTER_AVATAR = "CharacterAvatar",
  CHARACTER_PORTRAIT_PHOTO = "CharacterPortraitPhoto",
  CHARACTER_DESIGNER_AVATAR = "CharacterDesignerAvatar",
  CHARACTER_ANIMATOR_AVATAR = "CharacterAnimatorAvatar",
  VOICE_AVATAR = "VoiceAvatar",
  VOICE_SHOWCASE_AUDIO = "VoiceShowcaseAudio",
  ORIGINAL_VOICE = "OriginalVoice",
  CHAT_TOPIC_AVATAR = "ChatTopicAvatar",
  CHAT_TOPIC_COVER = "ChatTopicCover",
  PODCASTS_COVER = "PodcastsCover",
  ALBUM_COVER = "AlbumCover",
  // Product related labels
  PRODUCT_FOCUS_ICON = "ProductFocusIcon",
  PRODUCT_ICON = "ProductIcon",
  PRODUCT_GRAY_ICON = "ProductGrayIcon",
  PRODUCT_FRONT_VIEW = "ProductFrontView",
  PRODUCT_ANGLE_VIEW = "ProductAngleView",
  PRODUCT_PAIRING_VIDEO = "ProductPairingVideo",
  PRODUCT_DESCRIPTION = "ProductDescription",
  // Character related labels
  CHARACTER_AD_AVATAR = "CharacterAdAvatar",
  CHARACTER_BACKGROUND = "CharacterBackground",
  AUTHOR_AVATAR = "AuthorAvatar",
  // Chat topic related labels
  CHAT_TOPIC_AD_ICON = "ChatTopicAdIcon",
  CHAT_TOPIC_AD_AVATAR = "ChatTopicAdAvatar",
  TRIGGER_H200_CHARACTER = "TriggerH200Character",
  TRIGGER_H200_SIGNATURE = "TriggerH200Signature",
  TRIGGER_H200_AUDIO = "TriggerH200Audio",
  // Portal settings labels
  PORTAL_LOGO = "PortalLogo",
  PORTAL_AD_IMAGE = "PortalAdImage",
  PORTAL_APP_ICON = "PortalAppIcon",
  // 小塑像
  FIGURINE_FORM = "FigurineForm",
  FIGURINE_COVER = "FigurineCover",
  FIGURINE_AVATAR = "FigurineAvatar",
}
export const presetLabels: {
  key: PresetLabelKey;
  name: string;
  description: string;
  color: string;
}[] = [
  {
    name: "角色头像",
    key: PresetLabelKey.CHARACTER_AVATAR,
    description: "角色头像",
    color: "#8c8c8c",
  },
  {
    name: "角色肖像",
    key: PresetLabelKey.CHARACTER_PORTRAIT_PHOTO,
    description: "角色头像",
    color: "#8c8c8c",
  },
  {
    name: "角色创作者头像",
    key: PresetLabelKey.CHARACTER_DESIGNER_AVATAR,
    description: "角色创作者头像",
    color: "#8c8c8c",
  },
  {
    name: "角色动画作者头像",
    key: PresetLabelKey.CHARACTER_ANIMATOR_AVATAR,
    description: "角色动画作者头像",
    color: "#8c8c8c",
  },
  {
    name: "声音作者头像",
    key: PresetLabelKey.VOICE_AVATAR,
    description: "声音作者头像",
    color: "#8c8c8c",
  },
  {
    name: "声音演示文件",
    key: PresetLabelKey.VOICE_SHOWCASE_AUDIO,
    description: "声音演示文件",
    color: "#8c8c8c",
  },
  {
    name: "音色原声",
    key: PresetLabelKey.ORIGINAL_VOICE,
    description: "音色原声",
    color: "#8c8c8c",
  },
  {
    name: "聊天主题头像",
    key: PresetLabelKey.CHAT_TOPIC_AVATAR,
    description: "聊天主题头像",
    color: "#8c8c8c",
  },
  {
    name: "聊天主题封面图",
    key: PresetLabelKey.CHAT_TOPIC_COVER,
    description: "聊天主题封面图",
    color: "#8c8c8c",
  },
  // Product related labels
  {
    name: "产品聚焦图",
    key: PresetLabelKey.PRODUCT_FOCUS_ICON,
    description: "产品聚焦图",
    color: "#8c8c8c",
  },
  {
    name: "产品图",
    key: PresetLabelKey.PRODUCT_ICON,
    description: "产品图",
    color: "#8c8c8c",
  },
  {
    name: "产品灰色图",
    key: PresetLabelKey.PRODUCT_GRAY_ICON,
    description: "产品灰色图",
    color: "#8c8c8c",
  },
  {
    name: "产品正面图",
    key: PresetLabelKey.PRODUCT_FRONT_VIEW,
    description: "产品正面图",
    color: "#8c8c8c",
  },
  {
    name: "产品斜视图",
    key: PresetLabelKey.PRODUCT_ANGLE_VIEW,
    description: "产品斜视图",
    color: "#8c8c8c",
  },
  {
    name: "产品配对视频",
    key: PresetLabelKey.PRODUCT_PAIRING_VIDEO,
    description: "产品配对视频",
    color: "#8c8c8c",
  },
  {
    name: "产品说明",
    key: PresetLabelKey.PRODUCT_DESCRIPTION,
    description: "产品说明多媒体资源",
    color: "#8c8c8c",
  },
  // Character related labels
  {
    name: "角色广告头像",
    key: PresetLabelKey.CHARACTER_AD_AVATAR,
    description: "角色广告头像",
    color: "#8c8c8c",
  },
  {
    name: "角色背景",
    key: PresetLabelKey.CHARACTER_BACKGROUND,
    description: "角色背景",
    color: "#8c8c8c",
  },
  {
    name: "作者头像",
    key: PresetLabelKey.AUTHOR_AVATAR,
    description: "作者头像",
    color: "#8c8c8c",
  },
  // Chat topic related labels
  {
    name: "聊天主题广告图标",
    key: PresetLabelKey.CHAT_TOPIC_AD_ICON,
    description: "聊天主题广告图标",
    color: "#8c8c8c",
  },
  {
    name: "聊天主题广告头像",
    key: PresetLabelKey.CHAT_TOPIC_AD_AVATAR,
    description: "聊天主题广告头像",
    color: "#8c8c8c",
  },
  {
    name: "触发器H200页面角色图",
    key: PresetLabelKey.TRIGGER_H200_CHARACTER,
    description: "触发器H200页面角色图",
    color: "#8c8c8c",
  },
  {
    name: "触发器H200页面角色签名",
    key: PresetLabelKey.TRIGGER_H200_SIGNATURE,
    description: "触发器H200页面角色签名",
    color: "#8c8c8c",
  },
  {
    name: "触发器H200页面角色音频",
    key: PresetLabelKey.TRIGGER_H200_AUDIO,
    description: "触发器H200页面角色音频",
    color: "#8c8c8c",
  },
  // Portal settings labels
  {
    name: "Portal图标",
    key: PresetLabelKey.PORTAL_LOGO,
    description: "Portal图标",
    color: "#8c8c8c",
  },
  {
    name: "Portal广告图",
    key: PresetLabelKey.PORTAL_AD_IMAGE,
    description: "Portal广告图",
    color: "#8c8c8c",
  },
  {
    name: "Portal应用图标",
    key: PresetLabelKey.PORTAL_APP_ICON,
    description: "Portal应用图标",
    color: "#8c8c8c",
  },
  // Podcast related labels
  {
    name: "播客封面图",
    key: PresetLabelKey.PODCASTS_COVER,
    description: "播客封面图",
    color: "#8c8c8c",
  },
  // Album related labels
  {
    name: "专辑封面图",
    key: PresetLabelKey.ALBUM_COVER,
    description: "专辑封面图",
    color: "#8c8c8c",
  },
  // 小塑像
  {
    name: "小塑像形象",
    key: PresetLabelKey.FIGURINE_FORM,
    description: "小塑像形象",
    color: "#8c8c8c",
  },
  {
    name: "小塑像封面",
    key: PresetLabelKey.FIGURINE_COVER,
    description: "小塑像封面",
    color: "#8c8c8c",
  },
  {
    name: "小塑像头像",
    key: PresetLabelKey.FIGURINE_AVATAR,
    description: "小塑像头像",
    color: "#8c8c8c",
  },
];

export const toPresetLabels = (keys: string[]) =>
  presetLabels.filter((label) => keys.includes(label.key));
