import { CoreAPIClient, ListProjectsRequest, Project } from '@haivivi/aiot-sdk-ts';
import axios, { AxiosRequestConfig } from 'axios';
import { isEmpty } from 'lodash';

import { AIOT_ENDPOINT } from 'src/config';
import { paramsSerializer } from 'src/lib/url';
import { ApiError, PassApiError } from 'src/services/error';
import { errorHandler, injectToken } from 'src/services/helpers';

import { auth, getToken } from './auth';

const aiotInstance = axios.create({ baseURL: AIOT_ENDPOINT, paramsSerializer });
aiotInstance.interceptors.request.use(injectToken(getToken));
aiotInstance.interceptors.response.use(undefined, errorHandler);

export const aiot = new CoreAPIClient(aiotInstance);

export const passAiotApiErrors = (err: ApiError, map: { [key: string]: { [key: string]: string } }): PassApiError => {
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

export type ProjectExpan = Project & {
  ownerUsername?: string;
};

/**
 * 导出项目列表
 * @param req
 * @param config
 * @returns
 */
export const listExpanProjects = async (req: ListProjectsRequest, config?: AxiosRequestConfig) => {
  let res = await aiot.listProjects(req, config);
  const newList: ProjectExpan[] = res.data.map((item) => ({ ...item }) as ProjectExpan);

  const requests = [];
  newList.forEach((item) => {
    if (item.owner) {
      requests.push(
        auth.getUser({ userId: item.owner }).then(
          (res) => (item.ownerUsername = res.data?.username),
          () => {
            item.ownerUsername = item.owner;
          }
        )
      );
    }
  });
  await Promise.all(requests);

  res.data = newList as any[];
  return res;
};
