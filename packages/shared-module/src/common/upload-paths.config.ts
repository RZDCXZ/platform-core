/**
 * 统一的文件上传路径配置
 *
 * 用于规范化 Admin Web 和 Portal Web 之间的文件上传路径
 * 确保同一资源的文件能够被统一管理，便于追溯和后期维护
 */

export const uploadPaths = {
  portal: {
    erpSync: "portal/erp-sync",
    licenseImport: "portal/license-import",
    podcast: "portal/podcast",
    home: "home",
    about: "about-us",
    shop: "shop",
    bubblepal: "bubblepal",
    cocomate: "cocomate",
    document: "document",
    messageInsite: "message/insite",
    markdown: "md",
    dca: "portal/dca",
    character: "portal/character",
    voice: "portal/voice",
    chatTopic: "portal/chat-topic",
    figure: "portal/figure",
    product: "portal/product",
    settings: "portal/settings",
    personal: "portal/personal",
    partner: "portal/partner",
    resources: "portal/resources",
    resourcePolicy: "portal/resource-policy",
    comments: "home-page/comments",
    application: "application",
    trigger: "portal/character",
  },
  admin: {
    material: "material",
    virtualDevice: "virtualDevice",
    presetPrompt: "preset-prompt",
    accessPolicy: "access-policy",
    pushProject: "push/project",
    achievement: "achievement",
    dca: "digital-content-draft",
    character: "character",
    voice: "voice",
    chatTopic: "resource",
    product: "product",
    settings: "portal/portal-website-config",
    personal: "avatar",
    partner: "portal/partner",
    resources: "resource",
    resourcePolicy: "resource-policy",
    comments: "website",
    application: "website",
    trigger: "trigger",
  },
} as const;
