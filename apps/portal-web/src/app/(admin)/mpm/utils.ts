export const withKey = (basePath: string, key?: string | null) =>
  key ? `${basePath}?key=${encodeURIComponent(key)}` : basePath;
