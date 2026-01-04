import { isArray } from "lodash";
import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { ForbiddenContent } from "@/app/(admin)/aiot/project/[id]/forbidden-content";
import { getMyInfo } from "@/features";
import {
  listProjectAgents,
  type ListProjectAgentsQuery,
} from "@/features/aiot/agent";
import { getProject } from "@/features/aiot/project";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { AgentSearchBar } from "./agent-search";
import { AgentTable } from "./agent-table";
import { AgentProvider } from "./use-agent";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AIoT - Agents - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListProjectAgentsQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
  };
};

export default async function AgentsPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParamsType>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const projectId = params.id;

  const { agents } = await listProjectAgents(projectId, {
    ...toQuery(searchParams),
    count: false,
  });

  const project = await getProject(projectId);
  if (!project) {
    return notFound();
  }
  const currentUser = await getMyInfo();
  const currentUserId =
    typeof currentUser === "string" ? currentUser : currentUser.id;
  const isOwner =
    typeof project.owner === "string"
      ? project.owner === currentUserId
      : project.owner?.id === currentUserId;
  const isCollaborator = project.collaborators?.some(
    (collaborator) => collaborator === currentUserId,
  );

  const hasAccess = isOwner || isCollaborator;

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        showBack: true,
        breadCrumbItems: [
          {
            label: "AIoT",
            path: routes.apps.aiot.index.path,
          },
          {
            label: "项目列表",
            path: routes.apps.aiot.project.index.path,
          },
          {
            label: `项目"${project.name}"的agents`,
            active: true,
          },
        ],
      }}
    >
      {!hasAccess ? (
        <ForbiddenContent description="您没有该项目的访问权限" />
      ) : (
        <AgentProvider
          agents={agents ?? []}
          total={agents.length || 0}
          projectId={projectId}
          pageIndex={
            searchParams.pageIndex ? Number(searchParams.pageIndex) : 0
          }
          pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
          sorting={
            isArray(searchParams.sort)
              ? searchParams.sort[0]
              : searchParams.sort
          }
        >
          <AgentSearchBar />
          <AgentTable />
        </AgentProvider>
      )}
    </ContentContainer>
  );
}
