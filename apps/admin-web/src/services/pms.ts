import { User } from "@haivivi/auth-sdk-ts";
import { CoreAPIClient, ListStockTxnRequest, StockTxn } from "@haivivi/pms-sdk-ts";
import axios, { AxiosRequestConfig } from "axios";
import { isEmpty } from "lodash";

import { PMS_ENDPOINT } from "src/config";
import { paramsSerializer } from "src/lib/url";
import { ApiError, PassApiError } from "src/services/error";
import { errorHandler, injectToken } from "src/services/helpers";

import { auth, getToken } from "./auth";

const pmsInstance = axios.create({ baseURL: PMS_ENDPOINT, paramsSerializer });
pmsInstance.interceptors.request.use(injectToken(getToken));
pmsInstance.interceptors.response.use(undefined, errorHandler);

// const cacheMananger = reqOptimizeDuplicateRequest({
//   instance: pmsInstance,
// });
// pmsInstance.interceptors.request.use(cacheMananger.requestInterceptor);
// pmsInstance.interceptors.response.use(cacheMananger.responseInterceptor, cacheMananger.responseErrorInterceptor);

export const pms = new CoreAPIClient(pmsInstance);

export const passPmsApiErrors = (err: ApiError, map: { [key: string]: { [key: string]: string } }): PassApiError => {
  const { details = [], code } = err;
  const messageObj = {};
  const cacheKeys = [];
  if (!details.length || isEmpty(details)) return err;
  details.forEach(({ field, message }) => {
    field.split(",").forEach((key) => {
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
 * 获取出入库记录列表，同时获取出入库记录的用户信息
 */
export type ExpanStockTxn = StockTxn & {
  user?: User;
};

export const listExpanStockTxns = async (req: ListStockTxnRequest, config?: AxiosRequestConfig) => {
  let res = await pms.listStockTxn(req, config);
  const newList: ExpanStockTxn[] = res.data.map((item) => ({ ...item }) as ExpanStockTxn);
  const requests = [];
  newList.forEach((item) => {
    if (item.uid) {
      requests.push(
        auth
          .getUser({ userId: item.uid })
          .then((res) => (item.user = res.data))
          .catch((err) => console.error(err))
      );
    }
  });
  await Promise.all(requests);
  res.data = newList;
  return res;
};
