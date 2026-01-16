/**
 * 统一的文件上传路径配置
 *
 * 用于规范化 Admin Web 和 Portal Web 之间的文件上传路径
 * 确保同一资源的文件能够被统一管理，便于追溯和后期维护
 */

/**
 * 处理路径模板的通用函数
 * @param template 路径模板字符串，如 "/char/${id}/ma/a/img"
 * @param params 参数对象，如 { id: "123" }
 * @returns 处理后的路径，undefined 参数会被自动过滤，多余的斜杠会被清理
 */
const createPathFromTemplate = (
  template: string,
  params: Record<string, string | undefined>,
): string => {
  const result = template.replace(/\$\{(\w+)\}/g, (match, key) => {
    const value = params[key];
    return value || "";
  });
  // 清理多余的斜杠，但保留开头的斜杠
  return result.replace(/\/+/g, "/");
};

export const uploadPaths = {
  /**
   * 通用的文件上传路径
   */
  common: {
    markdown: "/common/md", // markdown编辑器嵌入的图片和附件
    resource: "/common/r", // 通用资源文件
  },
  /**
   * ERP同步相关文件上传路径
   */
  erpSync: {
    input: (id?: string): string =>
      createPathFromTemplate("private/erp/${id}/i", { id }), // ERP同步输入文件
    log: (id?: string): string =>
      createPathFromTemplate("private/erp/${id}/l", { id }), // ERP同步日志文件
  },
  /**
   * 许可证导入相关文件上传路径
   */
  licenseImport: {
    input: (id?: string): string =>
      createPathFromTemplate("private/license/${id}/i", { id }), // 许可证导入输入文件
    log: (id?: string): string =>
      createPathFromTemplate("private/license/${id}/l", { id }), // 许可证导入日志文件
  },
  /**
   * 播客相关文件上传路径
   */
  podcast: {
    mediaAssets: {
      cover: (id?: string) => createPathFromTemplate("/pt/${id}/ma/c", { id }),
    },
  },
  /**
   * 专辑相关文件上传路径
   */
  album: {
    mediaAssets: {
      cover: (id?: string) =>
        createPathFromTemplate("/album/${id}/ma/c", { id }),
    },
  },
  /**
   * 官网内容相关文件上传路径
   */
  officialWebsite: {
    home: {
      hero: {
        bgVideoWeb: "/ow/h/h/bgvw",
        bgImgMobile: "/ow/h/h/bgim",
        videoUrl: "/ow/h/h/v",
      },
      feature: {
        imageWeb: "/ow/h/f/iw",
        imageMobile: "/ow/h/f/im",
      },
      comment: {
        image: "/ow/h/c/i",
      },
    },
    aboutUs: {
      imageWeb: "/ow/au/iw",
      imageMobile: "/ow/au/im",
    },
    shop: {
      tmallQr: "/ow/sp/tlqr",
      tikTokQr: "/ow/sp/tkqr",
      officialQr: "/ow/sp/oqr",
    },
    bubblepal: {
      videoUrl: "/ow/bp/v",
    },
    cocomate: {
      videoUrl: "/ow/cm/v",
    },
    document: {
      file: "/ow/doc/f",
    },
    application: {
      download: "/ow/app/d",
      appImageWeb: "/ow/app/aiw",
      progressImageWeb: "/ow/app/piw",
      conversationImageWeb: "/ow/app/ciw",
      appImageMobile: "/ow/app/aim",
      progressImageMobile: "/ow/app/pim",
      conversationImageMobile: "/ow/app/cim",
    },
  },
  /**
   * 消息管理相关文件上传路径
   */
  message: {
    inbox: {
      file: (id?: string): string =>
        createPathFromTemplate("/msg/${id}/i/f", { id }),
    },
  },
  pushProject: {
    icon: (id?: string): string =>
      createPathFromTemplate("/ppj/${id}/i", { id }),
  },
  /**
   * 数字内容评审相关文件上传路径
   */
  digitalContentDraft: {
    audioTrackMetadata: {
      cover: (id?: string): string =>
        createPathFromTemplate("/dca/private/${id}/atm/c", { id }),
    },
    url: (id?: string): string =>
      createPathFromTemplate("/dca/private/${id}/url", { id }),
  },
  /**
   * 角色相关文件上传路径
   */
  character: {
    avatar: (id?: string): string =>
      createPathFromTemplate("/char/${id}/a", { id }),
    portraitPhoto: (id?: string): string =>
      createPathFromTemplate("/char/${id}/pp", { id }),
    designer: {
      avatar: (id?: string): string =>
        createPathFromTemplate("/char/${id}/d/a", { id }),
    },
    animator: {
      avatar: (id?: string): string =>
        createPathFromTemplate("/char/${id}/a/a/", { id }),
    },
    mediaAsset: {
      avatar: (id?: string): string =>
        createPathFromTemplate("/char/${id}/ma/a", { id }),
      advertiseAvatar: (id?: string): string =>
        createPathFromTemplate("/char/${id}/ma/ada", { id }),
      portrait: (id?: string): string =>
        createPathFromTemplate("/char/${id}/ma/p", { id }),
      background: (id?: string): string =>
        createPathFromTemplate("/char/${id}/ma/bg", { id }),
    },
  },
  /**
   * 声音相关文件上传路径
   */
  voice: {
    avatar: (id?: string): string =>
      createPathFromTemplate("/vc/${id}/a", { id }),
    originalVoice: (id?: string): string =>
      createPathFromTemplate("/vc/${id}/ov", { id }),
    showcaseAudio: (id?: string): string =>
      createPathFromTemplate("/vc/${id}/sa", { id }),
  },
  /**
   * 聊天主题相关文件上传路径
   */
  chatTopic: {
    avatar: (id?: string): string =>
      createPathFromTemplate("/ct/${id}/a", { id }),
    cover: (id?: string): string =>
      createPathFromTemplate("/ct/${id}/c", { id }),
    mediaAsset: {
      avatar: (id?: string): string =>
        createPathFromTemplate("/ct/${id}/ma/a", { id }),
      advertiseAvatar: (id?: string): string =>
        createPathFromTemplate("/ct/${id}/ma/ada", { id }),
      cover: (id?: string): string =>
        createPathFromTemplate("/ct/${id}/ma/c", { id }),
    },
  },
  /**
   * 小塑像相关文件上传路径
   */
  figurine: {
    mediaAsset: {
      avatar: (id?: string): string =>
        createPathFromTemplate("/fig/${id}/ma/a", { id }),
      figure: (id?: string): string =>
        createPathFromTemplate("/fig/${id}/ma/fig", { id }),
      cover: (id?: string): string =>
        createPathFromTemplate("/fig/${id}/ma/c", { id }),
    },
  },
  /**
   * 产品相关文件上传路径
   */
  product: {
    picture: (id?: string): string =>
      createPathFromTemplate("/prd/${id}/p", { id }),
    mediaAsset: {
      focusIcon: (id?: string): string =>
        createPathFromTemplate("/prd/${id}/ma/fic", { id }),
      icon: (id?: string): string =>
        createPathFromTemplate("/prd/${id}/ma/ic", { id }),
      greyIcon: (id?: string): string =>
        createPathFromTemplate("/prd/${id}/ma/gic", { id }),
      portrait: (id?: string): string =>
        createPathFromTemplate("/prd/${id}/ma/pt", { id }),
      portraitAlt: (id?: string): string =>
        createPathFromTemplate("/prd/${id}/ma/palt", { id }),
      pairing: (id?: string): string =>
        createPathFromTemplate("/prd/${id}/ma/pair", { id }),
      description: (id?: string): string =>
        createPathFromTemplate("/prd/${id}/ma/desc", { id }),
    },
  },
  /**
   * Portal网站配置相关文件上传路径
   */
  portalWebsiteConfig: {
    basicInfo: {
      logo: "/pw/basic/logo",
    },
    ad: {
      image: "/pw/ad/img",
    },
    app: {
      icon: "/pw/app/icon",
    },
  },
  /**
   * 个人信息相关文件上传路径
   */
  userProfile: {
    avatar: (id?: string) => createPathFromTemplate("/u/${id}/a", { id }),
  },
  /**
   * 合作伙伴相关文件上传路径
   */
  partner: {
    licensePic: (id?: string) =>
      createPathFromTemplate("/ptn/private/${id}/lp", { id }),
  },
  /**
   * 资源库相关文件上传路径
   */
  resource: {
    url: (id?: string): string =>
      createPathFromTemplate("/rsc/${id}/u", { id }),
  },
  /**
   * 资源访问策略相关文件上传路径
   */
  resourcePolicy: {
    thumbnail: (id?: string): string =>
      createPathFromTemplate("/rsp/${id}/t", { id }),
  },
  /**
   * 访问策略相关文件上传路径
   */
  accessPolicy: {
    thumbnail: (id?: string): string =>
      createPathFromTemplate("/ap/${id}/t", { id }),
  },
  /**
   * 触发器相关文件上传路径
   */
  trigger: {
    h200: {
      mediaAsset: {
        character: (id?: string): string =>
          createPathFromTemplate("/trig/${id}/h200/ma/char", { id }),
        signature: (id?: string): string =>
          createPathFromTemplate("/trig/${id}/h200/ma/sign", { id }),
      },
      audioUrl: (id?: string): string =>
        createPathFromTemplate("/trig/${id}/h200/audio", { id }),
    },
  },
  /**
   * 物料相关文件上传路径
   */
  material: {
    picture: (id?: string): string =>
      createPathFromTemplate("/mat/${id}/p", { id }),
    resource: (id?: string): string =>
      createPathFromTemplate("/mat/${id}/r", { id }),
  },
  /**
   * 虚拟设备相关文件上传路径
   */
  virtualDevice: {
    child: {
      avatar: (id?: string): string =>
        createPathFromTemplate("/vd/${id}/c/a", { id }),
    },
  },
  /**
   * 预设提示词相关文件上传路径
   */
  presetPrompt: {
    icon: (id?: string): string =>
      createPathFromTemplate("/pp/${id}/i", { id }),
  },
  /**
   * 成就相关文件上传路径
   */
  achievement: {
    badge: (id?: string): string =>
      createPathFromTemplate("/ach/${id}/b", { id }),
    badgeInactive: (id?: string): string =>
      createPathFromTemplate("/ach/${id}/bi", { id }),
  },
  /**
   * 曲库相关文件上传路径
   */
  mm: {
    cover: (id?: string): string =>
      createPathFromTemplate("/mm/${id}/c", { id }),
    url: (id?: string): string =>
      createPathFromTemplate("/mm/${id}/url", { id }),
  },
  /**
   * 固件相关文件上传路径
   */
  firmware: {
    image: "/firmwares/image",
    data: "/firmwares/data",
    ext: "/firmwares/ext",
  },
} as const;
