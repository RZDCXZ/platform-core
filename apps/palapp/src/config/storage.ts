import { InternalAxiosRequestConfig } from "axios";

export class Storage {
  authentication: {
    token: string;
  };
  project: {
    shortId: string;
  };
}

export const storage: Storage = new Storage();

export const injectToken = () => (config: InternalAxiosRequestConfig) => {
  const nc = { ...config };
  const token = storage.authentication?.token;
  if (token && !nc.headers["Authorization"]) {
    nc.headers["Authorization"] = `Bearer ${token}`;
  }
  return nc;
};

export const injectFetchToken = () => (request: Request) => {
  request.headers.set("X-Source", "palapp");
  const token = storage.authentication?.token;
  if (token && !request.headers.has("Authorization")) {
    request.headers.set("Authorization", `Bearer ${token}`);
  }
  return request;
};
