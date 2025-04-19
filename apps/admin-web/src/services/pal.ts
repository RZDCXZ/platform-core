import { User } from '@haivivi/auth-sdk-ts';
import {
  AchievementProgress,
  AchievementType,
  AggregateAchievementDto,
  AggregateCharDailyRankRequest,
  Campaign,
  Character,
  CharDailyRankAggResult,
  CharStatsResult,
  ChatTopic,
  CoreAPIClient,
  GetCharStatsRequest,
  GetVirtualDeviceRequest,
  ListAchievementProgressRequest,
  ListAchievementTypeRequest,
  ListCampaignRequest,
  ListMembershipsRequest,
  ListReportsRequest,
  ListVirtualDevicesRequest,
  Membership,
  PalUser,
  Plan,
  Report,
  VirtualDevice,
} from '@haivivi/pal-sdk-ts';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { isEmpty } from 'lodash';

import { PAL_ENDPOINT } from 'src/config';
import { paramsSerializer } from 'src/lib/url';
import { auth } from 'src/services';
import { ApiError, PassApiError } from 'src/services/error';
import { errorHandler, injectToken } from 'src/services/helpers';

import { getToken } from './auth';

const palInstance = axios.create({ baseURL: PAL_ENDPOINT, paramsSerializer });
palInstance.interceptors.request.use(injectToken(getToken));
palInstance.interceptors.response.use(undefined, errorHandler);

// const cacheMananger = reqOptimizeDuplicateRequest({
//   instance: palInstance,
// });
// palInstance.interceptors.request.use(cacheMananger.requestInterceptor);
// palInstance.interceptors.response.use(cacheMananger.responseInterceptor, cacheMananger.responseErrorInterceptor);

export const pal = new CoreAPIClient(palInstance);

export type CampaignWithExtra = Campaign & {
  plan?: Plan;
};

export const listCampaignsExtra = async (req: ListCampaignRequest): Promise<AxiosResponse<CampaignWithExtra[]>> => {
  let res = await pal.listCampaign(req);
  const requests = [];

  const newList: CampaignWithExtra[] = res.data.map((item) => ({ ...item }) as CampaignWithExtra);

  newList.forEach((item) => {
    requests.push(pal.getPlan({ planId: item.freePlan.id }).then((res) => (item.plan = res.data)));
  });
  await Promise.allSettled(requests); // 等待所有Promise完成（无论成功或失败），不会因为单个Promise的失败而中断。
  res.data = newList;
  return res;
};

export type AchievementTypeWithExtra = AchievementType & { achievementCount: number };

// 获取按照class分区的Achievements
export const listAchievementTypeExtra = async (
  req: ListAchievementTypeRequest
): Promise<AxiosResponse<AchievementTypeWithExtra[]>> => {
  const aggRes = await pal.aggregateAchievements({
    _limit: 10000,
    _offset: 0,
    body: {
      group: AggregateAchievementDto.Group.ACHIEVEMENT_TYPE,
    },
  });

  const res = await pal.listAchievementType(req);

  const withExtra = res.data.map((item) => {
    const achievementCount = aggRes.data.find((agg) => agg.achievementType === item.id)?.count || 0;
    return { ...item, achievementCount };
  });

  return {
    ...res,
    data: withExtra,
  };
};

export type ExpanReport = Report & {
  user?: PalUser;
};
export type AchievementProgressExpanReport = AchievementProgress & {
  user?: PalUser;
  achieveName?: string;
  achieveType?: string;
  vdName?: string;
  nickName?: string;
  achieveProgress?: number;
};

export const listExpanReports = async (req: ListReportsRequest, config?: AxiosRequestConfig) => {
  let res = await pal.listReports(req, config);
  const newList: ExpanReport[] = res.data.map((item) => ({ ...item }) as ExpanReport);
  const requests = [];
  newList.forEach((item) => {
    if (item.uid) {
      requests.push(pal.getUser({ userId: item.uid }).then((res) => (item.user = res.data)));
    }
  });
  await Promise.all(requests);
  res.data = newList;
  return res;
};

export type ExpanVirtualDevice = VirtualDevice & {
  user?: PalUser;
  character?: Character;
  chatTopic?: ChatTopic;
};

export const listExpanVirtualDevices = async (req: ListVirtualDevicesRequest, config?: AxiosRequestConfig) => {
  let res = await pal.listVirtualDevices(req, config);
  const newList: ExpanVirtualDevice[] = res.data.map((item) => ({ ...item }) as ExpanVirtualDevice);
  const requests = [];
  newList.forEach((item) => {
    if (item.uid) {
      requests.push(
        pal.getUser({ userId: item.uid }).then(
          (res) => (item.user = res.data),
          () => {
            item.user = { id: item.uid } as PalUser;
          }
        )
      );
    }
    if (item.characterId) {
      requests.push(
        pal.getCharacter({ characterId: item.characterId }).then(
          (res) => (item.character = res.data),
          () => {
            item.character = { id: item.characterId } as Character;
          }
        )
      );
    }

    if (item.chatTopicId) {
      requests.push(
        pal.getChatTopic({ chatTopicId: item.chatTopicId }).then(
          (res) => (item.chatTopic = res.data),
          () => {
            item.chatTopic = { id: item.chatTopicId } as ChatTopic;
          }
        )
      );
    }
  });
  await Promise.all(requests);
  res.data = newList;
  return res;
};

export type CharDailyRank = CharDailyRankAggResult & {
  character: Character;
};

export type CharStats = CharStatsResult & {
  character: Character;
};

export const ListCharDailyRank = async (req: AggregateCharDailyRankRequest): Promise<AxiosResponse> => {
  let res = await pal.aggregateCharDailyRank(req);
  const newList: CharDailyRank[] = res.data.map((item) => ({ ...item }) as CharDailyRank);
  const requests = [];
  newList.forEach((item) => {
    if (item.characterId) {
      requests.push(
        pal.getCharacter({ characterId: item.characterId }).then(
          (res) => (item.character = res.data),
          () => {
            item.character = { id: item.characterId } as Character;
          }
        )
      );
    }
  });
  await Promise.all(requests);
  res.data = newList;
  return res;
};

export const ListCharStats = async (req: GetCharStatsRequest): Promise<AxiosResponse> => {
  let res = await pal.getCharStats(req);
  const newList: CharStats[] = res.data.map((item) => ({ ...item }) as CharStats);
  const requests = [];
  newList.forEach((item) => {
    if (item.characterId) {
      requests.push(
        pal.getCharacter({ characterId: item.characterId }).then(
          (res) => (item.character = res.data),
          () => {
            item.character = { id: item.characterId } as Character;
          }
        )
      );
    }
  });

  await Promise.all(requests);
  res.data = newList;
  return res;
};

export const getExpanVirtualDevices = async (req: GetVirtualDeviceRequest, config?: AxiosRequestConfig) => {
  let res = await pal.getVirtualDevice(req, config);

  const newItem: ExpanVirtualDevice = { ...res.data } as ExpanVirtualDevice;
  const requests = [];
  if (newItem.uid) {
    requests.push(pal.getUser({ userId: newItem.uid }).then((res) => (newItem.user = res.data)));
  }
  if (newItem.characterId) {
    requests.push(
      pal.getCharacter({ characterId: newItem.characterId }).then(
        (res) => (newItem.character = res.data),
        () => {
          newItem.character = { id: newItem.characterId } as Character;
        }
      )
    );
  }
  if (newItem.chatTopicId) {
    requests.push(
      pal.getChatTopic({ chatTopicId: newItem.chatTopicId }).then(
        (res) => (newItem.chatTopic = res.data),
        () => {
          newItem.chatTopic = { id: newItem.chatTopicId } as ChatTopic;
        }
      )
    );
  }
  await Promise.all(requests);
  res.data = newItem;
  return res;
};

export const passPalApiErrors = (err: ApiError, map: { [key: string]: { [key: string]: string } }): PassApiError => {
  const { details = [], code } = err;
  const messageObj = {};
  const cacheKeys = [];
  if (!details.length || isEmpty(details)) return err;
  details.forEach(({ field, message }) => {
    field.split(',').forEach((key) => {
      cacheKeys.push(key);
      if (map[code]?.[String(key)]) {
        messageObj[key] = map[code]?.[String(key)];
      } else {
        messageObj[key] = message;
      }
    });
  });
  return {
    code,
    keys: cacheKeys,
    message: messageObj,
  };
};

/**
 * 导出成就进度列表
 * @param req
 * @param config
 * @returns
 */
export const listExpanAchievementProgress = async (
  req: ListAchievementProgressRequest,
  config?: AxiosRequestConfig
) => {
  let res = await pal.listAchievementProgress(req, config);
  const newList: AchievementProgressExpanReport[] = res.data.map((item) => ({
    ...item,
    vdName: item.virtualDevice?.name,
    achieveName: item.achievement?.name, // 成就名
    achieveType: item.achievementType?.name, // 成就类别
    achieveProgress: item.progress, // 成就进度
  }));

  const requests = [];
  newList.forEach((item) => {
    if (item.uid) {
      requests.push(pal.getUser({ userId: item.uid }).then((res) => (item.nickName = res.data.nickname)));
    }
  });
  await Promise.all(requests);

  res.data = newList as any[];
  return res;
};

/**
 * pal上传公共接口
 * @param req
 * @param config
 * @returns
 */
export const palUploadFile = async (file: any, dir?: string) => {
  const formData = new FormData();
  formData.append('file', file);
  if (dir) formData.append('dir', dir);

  const res: any = await palInstance({
    method: 'post',
    url: '/pal/v1/upload-file',
    data: formData,
  });
  return res;
};

export type MembershipExpan = Membership & {
  user?: User;
};

export const listExpanMemberships = async (req: ListMembershipsRequest, config?: AxiosRequestConfig) => {
  try {
    let res = await pal.listMemberships(req, config);
    const newList: MembershipExpan[] = res.data.map((item) => ({ ...item }) as MembershipExpan);
    const requests = [];
    newList.forEach((item) => {
      if (item.uid) {
        requests.push(
          auth
            .getUser({ userId: item.uid })
            .then((res) => (item.user = res.data))
            .catch((error) => {
              console.error(`获取用户信息失败,用户ID: ${item.uid}`, error);
            })
        );
      }
    });
    await Promise.all(requests);
    res.data = newList;
    return res;
  } catch (error) {
    console.error('获取会员列表失败', error);
    throw new Error('获取会员列表失败，请稍后重试');
  }
};
