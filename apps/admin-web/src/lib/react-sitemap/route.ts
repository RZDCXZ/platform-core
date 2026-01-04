import { RouteObject } from "react-router-dom";

import { Entry } from "./entry";

export const getRoutes = (entries: Entry[]): RouteObject[] => {
  return entries.map((entry) => ({
    ...entry,
    children: entry.children ? getRoutes(entry.children) : undefined,
    handle: { entry },
  })) as RouteObject[];
};
