import {
  client as aiotClient,
  upsertProject,
} from "@haivivi/aiot-sdk-ts-fetch";
import {
  client as authClient,
  createNamespace,
} from "@haivivi/auth-sdk-ts-fetch";
import { client as palClient } from "@haivivi/pal-sdk-ts-fetch";
import { client as palappClient } from "@haivivi/palapp-sdk-ts-fetch";
import { client as palgearClient } from "@haivivi/palgear-sdk-ts-fetch";
import { client as pmsClient } from "@haivivi/pms-sdk-ts-fetch";
import { client as portalClient } from "@haivivi/portal-sdk-ts-fetch";
import { client as pushClient } from "@haivivi/push-sdk-ts-fetch";
import { settings } from "./settings";

const errorHanding = (error: unknown) => {
  return Promise.reject(error);
};

type Client = typeof aiotClient;

const injectFetchToken =
  (token?: string, isPalClient?: boolean) => async (request: Request) => {
    if (!request.headers.has("Authorization")) {
      request.headers.set("Authorization", `Bearer ${token}`);
    }
    // 为 pal client 添加 X-Source header
    if (isPalClient && !request.headers.has("X-Source")) {
      request.headers.set("X-Source", "palapp");
    }
    return request;
  };

export function initService(
  client: Client,
  baseUrl: string,
  token: string,
  isPalClient = false,
) {
  const config = client.getConfig();
  if (!config.baseUrl) {
    client.setConfig({
      baseUrl,
      throwOnError: true,
    });

    client.interceptors.request.use(injectFetchToken(token, isPalClient));
    client.interceptors.error.use(errorHanding);
  }
}

export async function initAllServices(endpoint?: string) {
  // 获取 token
  const res = await fetch(
    `${(endpoint || settings.auth.endpoint).replace(/\/+$/, "")}/auth/v1/me/@refresh`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        key: settings.authentication.key,
      }),
    },
  );
  if (!res.ok) {
    throw new Error(
      `Failed to refresh token: ${String(res.status)} ${await res.text()}`,
    );
  }
  const data = await res.json();

  const token = data.token;

  // 初始化 sdk
  initService(authClient, endpoint || settings.auth.endpoint, token);
  initService(aiotClient, endpoint || settings.aiot.endpoint, token);
  initService(palClient, endpoint || settings.pal.endpoint, token, true); // 为 pal client 添加 X-Source header
  initService(pmsClient, endpoint || settings.pms.endpoint, token);
  initService(palappClient, endpoint || settings.palapp.endpoint, token);
  initService(portalClient, endpoint || settings.portal.endpoint, token);
  initService(palgearClient, endpoint || settings.palgear.endpoint, token);
  initService(pushClient, endpoint || settings.push.endpoint, token);

  // 清理数据库并初始化依赖数据
  const clearCollections = async () => {
    const baseURL = endpoint || settings.mock.endpoint;
    // 清理 mock 数据
    try {
      await fetch(`${baseURL}/mock/v1/mocks/clear`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
    } catch (err) {
      console.error(err);
      throw new Error(`Failed to clear mock data`);
    }

    try {
      const projectInfo = {
        name: settings.pal.project.key,
        key: settings.pal.project.key,
        desc: settings.pal.project.key,
      };
      await upsertProject({ body: projectInfo });
    } catch (err) {
      console.error(err);
      throw new Error(`Failed to upsert project`);
    }

    try {
      await createNamespace({
        body: {
          key: settings.aiot.gear.scope,
          name: settings.aiot.gear.scope,
        },
      });
    } catch (err) {
      console.error(err);
      throw new Error(`Failed to create namespace`);
    }
  };

  return clearCollections;
}
