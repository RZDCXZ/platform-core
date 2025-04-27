import { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { cloneDeep } from 'lodash';

interface CacheEntry<T = any> {
  data: T;
  expires: number; // 缓存的有效期时间戳
}
type ApiCacheRoute = {
  method: string;
  path: string;
};
type RequestRule = ApiCacheRoute & {
  cancel: Array<ApiCacheRoute>;
};
interface CacheOptions {
  defaultCacheDuration: number; // 默认缓存时间，单位毫秒
  optimizeDuplicateReqPaths?: RequestRule[];
  instance: any;
}

// 获取缓存的 key，可以根据请求的 URL 和参数生成唯一标识
function generateCacheKey(config: AxiosRequestConfig): string {
  let { url, method, params, data } = config;
  params = typeof params === 'string' ? JSON.parse(params) : params;
  data = typeof data === 'string' ? JSON.parse(data) : data;
  return `${method}|${url}|${JSON.stringify(params)}|${JSON.stringify(data)}`;
}

export const getRequestCacheManager = (options: CacheOptions) => {
  const instance = options.instance;
  const defaultCacheDuration: number = options.defaultCacheDuration;
  const optimizeDuplicateReqPaths: RequestRule[] = options.optimizeDuplicateReqPaths || [];
  const cache: Map<string, CacheEntry> = new Map();
  const pendingRequests: Set<string> = new Set();
  const deferRequestsMap: Map<string, any> = new Map();
  function checkNeedCacheByUrl(url: string): RequestRule {
    for (let i = 0, len = optimizeDuplicateReqPaths.length; i < len; i++) {
      const rule = optimizeDuplicateReqPaths[i];
      if (url.includes(rule.path)) return rule;
    }
    return null;
  }
  function checkCancelCache(map: Map<string, any>, routes: ApiCacheRoute[]) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    map.forEach((_, key) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const [__, url] = key.split('|', 2);
      // 遍历cancel列表，检查是否有匹配项
      for (const cancel of routes) {
        if (url.includes(cancel.path)) {
          map.delete(key);
        }
      }
    });
  }
  return {
    responseErrorInterceptor: (err) => err,
    responseInterceptor(response: AxiosResponse): AxiosResponse {
      const {
        config: { method, url },
      } = response;
      const cacheRule = checkNeedCacheByUrl(url);
      const isNotGetReq = cacheRule?.cancel.some((item) => item.method === method);

      if (isNotGetReq) {
        checkCancelCache(cache, cacheRule.cancel);
      } else if (cacheRule) {
        const cacheKey = generateCacheKey(response.config);

        const expiresHeader = response.headers['expires'];
        const expiresAt = expiresHeader ? Number(expiresHeader) : defaultCacheDuration * 1000;

        cache.set(cacheKey, {
          data: { ...response },
          expires: Date.now() + expiresAt,
        });

        pendingRequests.delete(cacheKey);
        deferRequestsMap.get(cacheKey)?.forEach((callback) => callback());
        deferRequestsMap.delete(cacheKey);
      }

      return response;
    },
    requestInterceptor(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig | Promise<any> {
      const { method, url } = config;
      const cacheRule = checkNeedCacheByUrl(url);
      const isNotGetReq = cacheRule?.cancel.some((item) => item.method === method);
      if (isNotGetReq) {
        return config;
      }

      const cacheKey = generateCacheKey(config);
      const cacheEntry = cache.get(cacheKey);
      const cancelRequest = pendingRequests.has(cacheKey);
      if (cancelRequest && cacheRule) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        return new Promise((_, reject) => {
          const queue = deferRequestsMap.get(cacheKey);
          if (!queue) {
            deferRequestsMap.set(cacheKey, [() => reject(instance(config))]);
          } else {
            queue.push(() => reject(instance(config)));
          }
        });
      }
      if (cacheEntry && cacheEntry.expires > Date.now()) {
        return Promise.reject({
          ...config,
          ...cacheEntry.data,
          data: cloneDeep(cacheEntry?.data?.data),
        });
      } else if (cacheEntry && cacheEntry.expires < Date.now()) {
        cache.delete(cacheKey);
      }
      pendingRequests.add(cacheKey);
      return config;
    },
  };
};
