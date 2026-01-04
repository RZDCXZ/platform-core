"use client";

import { type Project } from "@/features/aiot/project";
import { type User } from "@/features/user";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchProjectSchema, SearchProjectSchemaType } from "./schema";

interface HookProp {
  projects: Project[];
  total: number;
  allPartnerUsers: User[];
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  projects,
  pageSize,
  pageIndex,
  sorting,
  total,
  allPartnerUsers,
}: HookProp) => {
  const searchList = useSearchList<SearchProjectSchemaType>({
    defaultValues: {
      shortId: "",
      name_like: "",
      key: "",
      id: "",
      createAt: {
        start: null,
        end: null,
      },
    },
    schema: searchProjectSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  return {
    ...searchList,
    projects,
    total,
    pageSize,
    pageIndex,
    sorting,
    allPartnerUsers,
  };
};

const [useProject, ProjectProvider] = createHookedContext(useHook);
export { ProjectProvider, useProject };
