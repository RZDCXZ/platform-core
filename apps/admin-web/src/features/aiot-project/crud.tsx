import { ListProjectsRequest } from "@haivivi/aiot-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { aiot } from "src/services";

export const useProjectsList = (req: ListProjectsRequest) => {
  const [state, listProjects] = useQuery(aiot.listProjects, req);
  return [state, listProjects] as const;
};

export const useProject = (key: string) => {
  const [state, getProjectByKey] = useQuery(aiot.getProject, { projectSearchCriteria: `key:${key}` });
  return [state, getProjectByKey] as const;
};

export const ProjectApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    key: "key已存在",
  },
};
