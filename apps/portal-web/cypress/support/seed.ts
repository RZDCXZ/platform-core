import { auth, portal } from "@/lib/sdk";

const cachedToken = { token: "", expiration: 0 };

async function getTokenFromServer(): Promise<string> {
  if (cachedToken.expiration > Date.now()) {
    return cachedToken.token;
  }

  const endpoint = Cypress.env("AUTH_ENDPOINT") as string;
  const key = Cypress.env("AUTHENTICATION_KEY") as string;
  const res = await fetch(`${endpoint}/auth/v1/me/@refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      key,
    }),
  });

  if (res.ok) {
    const data = (await res.json()) as { token: string; tokenExpireAt: string };
    cachedToken.token = data.token;
    cachedToken.expiration = new Date(data.tokenExpireAt).getTime() - 600000;
  } else {
    throw new Error("Failed to get token from server");
  }

  return cachedToken.token;
}

const injectCypressFetchToken = () => async (request: Request) => {
  const token = await getTokenFromServer();
  if (token && !request.headers.has("Authorization")) {
    request.headers.set("Authorization", `Bearer ${token}`);
  }
  return request;
};

auth.client.setConfig({
  baseUrl: Cypress.env("AUTH_ENDPOINT") as string,
});

portal.client.setConfig({
  baseUrl: Cypress.env("PORTAL_ENDPOINT") as string,
});

try {
  // @ts-expect-error clear method exists but not in type definition
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call -- as above
  auth.client.interceptors.request.clear();
  // @ts-expect-error clear method exists but not in type definition
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call -- as above
  portal.client.interceptors.request.clear();
} catch (error) {
  // ignore
}

auth.client.interceptors.request.use(injectCypressFetchToken());
portal.client.interceptors.request.use(injectCypressFetchToken());

export {
  getPortalAd,
  getPortalBaseInfo,
  getPortalMenu,
  upsertPortalAd,
  upsertPortalAppList,
  upsertPortalBaseInfo,
  upsertPortalMenu,
} from "@/features/portal-website-config";

export { createPartner } from "@/features/partner";

export {
  createNamespace,
  deleteNamespace,
  getNamespace,
  updateNamespace,
} from "@/features/namespace";
export { createUser, deleteUser, updateUser } from "@/features/user";
