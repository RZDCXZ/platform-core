import { listUsers, login, User } from "@haivivi/auth-sdk-ts-fetch";
import { PalUser } from "@haivivi/pal-sdk-ts-fetch";

import { settings } from "../settings";
import { cookProjects } from "./aiot/project";
import { cookNamespaces } from "./auth/namespace";
import {
  cookAdminUsers,
  cookEmployee,
  cookPartnerUsers,
  cookUsers,
} from "./auth/user";
import { cookAccessPolicy } from "./pal/access-policy";
import { cookAchievements } from "./pal/achievement";
import { cookAchievementProgress } from "./pal/achievement-progress";
import { cookAchievementTypes } from "./pal/achievement-type";
import { cookAlbums } from "./pal/album";
import { cookAudioTracks } from "./pal/audio-track";
import { cookCampaigns } from "./pal/campaigns";
import { cookCharacters } from "./pal/character/character";
import { cookDingGuaGua } from "./pal/character/dingguagua";
import { cookEinstein } from "./pal/character/einstein";
import { cookElsa } from "./pal/character/elsa";
import { cookJudyHopps } from "./pal/character/judy";
import { cookPeppaPig } from "./pal/character/peppa-pig";
import { cookStockExpert } from "./pal/character/stock-expert";
import { cookChatTopics } from "./pal/chat-topics";
import { cookDeviceAuth } from "./pal/device-auth";
import { cookDeviceGiftCards } from "./pal/device-gift-card";
import { cookDeviceGiftCardGenRecords } from "./pal/device-gift-card-gen-record";
import { cookDeviceLogs } from "./pal/device-log";
import { cookDeviceLogBackups } from "./pal/device-log-backup";
import { cookFeedbacks } from "./pal/feedback";
import { cookFigurines } from "./pal/figurine";
import { cookFigurineCards } from "./pal/figurine-card";
import { cookFigurineCardGenRecords } from "./pal/figurine-card-gen-record";
import { cookFirmware } from "./pal/firmware";
import { cookGeneralCampaigns } from "./pal/general-campaigns";
import { cookGiftCards } from "./pal/gift-card";
import { cookGiftCardGenRecords } from "./pal/gift-card-gen-record";
import { cookHourlyAgg } from "./pal/hourly-aggregations";
import { cookLabels } from "./pal/label";
import { generateMembershipPalId } from "./pal/membership-palid";
import { cookOrders } from "./pal/order";
import { cookPayments } from "./pal/payment";
import { cookPlans } from "./pal/plan";
import { cookPlaylists } from "./pal/playlist";
import { cookPods } from "./pal/pod";
import { cookPodMembers } from "./pal/pod-member";
import { cookPodcasts } from "./pal/podcast";
import { cookPresetPrompts } from "./pal/preset-prompt";
import { cookReports } from "./pal/report";
import { cookSeries } from "./pal/series";
import { cookSubscriptions } from "./pal/subscription";
import { cookUserFigurineTokens } from "./pal/user-figurine-token";
import { cookVirtualDevices } from "./pal/virtual-device";
import { cookDevices } from "./pms/device";
import { cookDeviceMfrs } from "./pms/device-mfr";
import { cookDeviceSellers } from "./pms/device-seller";
import { cookDeviceSeries } from "./pms/device-series";
import { cookLeads } from "./pms/leads";
import { cookMaterials } from "./pms/material";
import { cookMIITLicenses } from "./pms/miit-license";
import { cookProducts } from "./pms/product";
import { cookResellers } from "./pms/reseller";
import { cookSuppliers } from "./pms/supplier";
import { cookDigitalContentDraft } from "./portal/digital-content-draft";
import { cookPartner } from "./portal/partner";
import { cookResourcePolicy } from "./portal/resource-policy";
import { cookPortalWebsiteConfig } from "./portal/website-config";
import { cookDeliveryRecords } from "./push/delivery-record";
import { cookPushDevices } from "./push/device";
import { cookPushMessages } from "./push/message";
import { cookPushProjects } from "./push/project";
import { cookPushProviders } from "./push/provider";
import { cookRecipients } from "./push/recipient";
import { cookSMSSignatures } from "./push/sms-signature";
import { cookSMSTemplates } from "./push/sms-template";

type PalUserWithToken = PalUser & {
  token?: string;
};
type UserWithToken = User & {
  token?: string;
};

export const getUsersWithToken = async (
  needToken: boolean = false,
): Promise<PalUserWithToken[]> => {
  const usersResp = await listUsers({
    query: { _limit: 1000, scope: settings.pal.user.scopes.split(",") },
  });
  const users = usersResp.data.filter((item) => item.username !== "z8o7q");
  let list: PalUserWithToken[] = [];
  if (!needToken) {
    list = users;
  } else {
    for (const user of users) {
      const loginResp = await login({
        body: {
          scope: settings.bubblepal.ns,
          login: user.username ?? "",
          password: "Hai12345",
        },
      });
      list.push({
        ...user,
        token: loginResp.data.token,
      });
    }
  }
  return list;
};

export const getEmployeeWithToken = async (
  needToken: boolean = false,
): Promise<UserWithToken[]> => {
  const usersResp = await listUsers({
    query: { _limit: 1000, ns_scope: [settings.corp.ns] },
  });
  const users = usersResp.data.filter(
    (item) => item.username !== "test" && item.username !== "fcp-xwb",
  );

  let list: UserWithToken[] = [];
  if (!needToken) {
    list = users;
  } else {
    for (const user of users) {
      const loginResp = await login({
        body: {
          scope: settings.root.ns,
          login: user.username ?? "",
          password: "Hai12345",
        },
      });
      list.push({
        ...user,
        token: loginResp.data.token,
      });
    }
  }
  return list;
};

type TaskType = {
  id: string;
  name: string;
  handle: Function;
};

export const taskList: TaskType[] = [
  {
    id: "init-namespaces",
    name: "初始化组织架构",
    handle: cookNamespaces,
  },
  {
    id: "init-users",
    name: "初始化 C 端用户",
    handle: cookUsers,
  },
  {
    id: "init-admins",
    name: "初始化管理员",
    handle: cookAdminUsers,
  },
  {
    id: "init-employee",
    name: "初始化内部员工",
    handle: cookEmployee,
  },
  {
    id: "init-partner-user",
    name: "初始化合作伙伴用户",
    handle: cookPartnerUsers,
  },
  {
    id: "init-device-series",
    name: "初始化设备系列模型",
    handle: cookDeviceSeries,
  },
  {
    id: "init-device-sellers",
    name: "初始化设备销售渠道",
    handle: cookDeviceSellers,
  },
  {
    id: "init-device-mfrs",
    name: "初始化设备生产商",
    handle: cookDeviceMfrs,
  },
  {
    id: "init-achievement-types",
    name: "初始化成就分类",
    handle: cookAchievementTypes,
  },
  {
    id: "init-achievements",
    name: "初始化成就",
    handle: cookAchievements,
  },
  {
    id: "init-preset-prompts",
    name: "初始化预设提示词",
    handle: cookPresetPrompts,
  },
  {
    id: "init-characters",
    name: "初始化角色",
    handle: async () => {
      await Promise.all([
        cookPeppaPig(),
        cookEinstein(),
        cookElsa(),
        cookJudyHopps(),
        cookStockExpert(),
        cookDingGuaGua(),
      ]);
      await cookCharacters();
    },
  },
  {
    id: "init-chat-topics",
    name: "初始化聊天主题",
    handle: cookChatTopics,
  },
  {
    id: "init-podcasts",
    name: "初始化播客",
    handle: cookPodcasts,
  },
  {
    id: "init-labels",
    name: "初始化labels",
    handle: cookLabels,
  },
  {
    id: "init-figurine",
    name: "初始化小塑像",
    handle: cookFigurines,
  },
  {
    id: "init-figurineCard",
    name: "初始化F卡",
    handle: cookFigurineCards,
  },
  {
    id: "init-user-figurine-token",
    name: "初始化UFT",
    handle: cookUserFigurineTokens,
  },
  {
    id: "init-figurineCardGenRecord",
    name: "初始化F卡生成记录",
    handle: cookFigurineCardGenRecords,
  },
  {
    id: "init-virtual-devices",
    name: "初始化虚拟设备",
    handle: cookVirtualDevices,
  },
  {
    id: "init-pods",
    name: "初始化泡泡屋",
    handle: cookPods,
  },
  {
    id: "init-pod-members",
    name: "初始化泡泡屋成员",
    handle: cookPodMembers,
  },
  {
    id: "init-achievement-progress",
    name: "初始化成就进度",
    handle: cookAchievementProgress,
  },
  {
    id: "init-products",
    name: "初始化产品",
    handle: cookProducts,
  },
  {
    id: "init-partner",
    name: "初始化合作伙伴",
    handle: cookPartner,
  },
  {
    id: "init-devices",
    name: "初始化物理设备",
    handle: cookDevices,
  },
  {
    id: "init-device-auth",
    name: "初始化设备绑定",
    handle: cookDeviceAuth,
  },
  {
    id: "init-device-logs",
    name: "初始化日志",
    handle: cookDeviceLogs,
  },
  {
    id: "init-miit-licenses",
    name: "初始化工信部入网许可",
    handle: cookMIITLicenses,
  },
  {
    id: "init-reports",
    name: "初始化报告",
    handle: cookReports,
  },
  {
    id: "init-plans",
    name: "初始化套餐",
    handle: cookPlans,
  },
  {
    id: "init-subscriptions",
    name: "初始化订阅记录",
    handle: cookSubscriptions,
  },
  {
    id: "generate-membership-palid",
    name: "生成会员 palId",
    handle: generateMembershipPalId,
  },
  {
    id: "init-orders",
    name: "初始化订单",
    handle: cookOrders,
  },
  {
    id: "init-payments",
    name: "初始化支付记录",
    handle: cookPayments,
  },
  {
    id: "init-materials",
    name: "初始化物料",
    handle: cookMaterials,
  },
  {
    id: "init-resellers",
    name: "初始化经销商",
    handle: cookResellers,
  },
  {
    id: "init-suppliers",
    name: "初始化供应商",
    handle: cookSuppliers,
  },
  {
    id: "init-leads",
    name: "初始化订阅邮箱",
    handle: cookLeads,
  },
  {
    id: "init-project",
    name: "初始化项目",
    handle: cookProjects,
  },
  {
    id: "init-feedbacks",
    name: "初始化反馈",
    handle: cookFeedbacks,
  },
  {
    id: "init-campaigns",
    name: "初始化设备礼品卡促销",
    handle: cookCampaigns,
  },
  {
    id: "init-general-campaigns",
    name: "初始化通用礼品卡促销",
    handle: cookGeneralCampaigns,
  },
  {
    id: "init-dgcs",
    name: "初始化设备礼品卡",
    handle: cookDeviceGiftCards,
  },
  {
    id: "init-gift-cards",
    name: "初始化通用礼品卡",
    handle: cookGiftCards,
  },
  {
    id: "init-dgc-gen-records",
    name: "初始化设备礼品卡生成记录",
    handle: cookDeviceGiftCardGenRecords,
  },
  {
    id: "init-gic-gen-records",
    name: "初始化通用礼品卡生成记录",
    handle: cookGiftCardGenRecords,
  },
  {
    id: "init-hourly-aggregations",
    name: "初始化日活数据看板",
    handle: cookHourlyAgg,
  },
  {
    id: "init-audio-tracks",
    name: "初始化曲库",
    handle: cookAudioTracks,
  },
  {
    id: "init-album",
    name: "初始化专辑",
    handle: cookAlbums,
  },
  {
    id: "init-access-policy",
    name: "初始化访问策略",
    handle: cookAccessPolicy,
  },
  {
    id: "init-resource-policy",
    name: "初始化资源访问策略",
    handle: cookResourcePolicy,
  },
  {
    id: "init-device-log-backup",
    name: "初始化日志存档",
    handle: cookDeviceLogBackups,
  },
  {
    id: "init-digital-content-draft",
    name: "初始化数字内容评审",
    handle: cookDigitalContentDraft,
  },
  {
    id: "init-playlist",
    name: "初始化播放列表",
    handle: cookPlaylists,
  },
  {
    id: "init-portal-website-config",
    name: "初始化 Portal 设置",
    handle: cookPortalWebsiteConfig,
  },
  { id: "init-firmware", name: "初始化固件", handle: cookFirmware },
  { id: "init-series", name: "初始化系列", handle: cookSeries },
  {
    id: "init-push-projects",
    name: "初始化 PUSH 项目",
    handle: cookPushProjects,
  },
  {
    id: "init-push-providers",
    name: "初始化 PUSH 提供商",
    handle: cookPushProviders,
  },
  {
    id: "init-push-recipients",
    name: "初始化 PUSH 收件人",
    handle: cookRecipients,
  },
  {
    id: "init-push-devices",
    name: "初始化 PUSH 用户设备",
    handle: cookPushDevices,
  },
  {
    id: "init-push-sms-templates",
    name: "初始化 PUSH 短信模版",
    handle: cookSMSTemplates,
  },
  {
    id: "init-push-sms-templates",
    name: "初始化 PUSH 短信签名",
    handle: cookSMSSignatures,
  },
  {
    id: "init-push-messages",
    name: "初始化 PUSH 消息",
    handle: cookPushMessages,
  },
  {
    id: "init-push-delivery-records",
    name: "初始化 PUSH 投递记录",
    handle: cookDeliveryRecords,
  },
];
