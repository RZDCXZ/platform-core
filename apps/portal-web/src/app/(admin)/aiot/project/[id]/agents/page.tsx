import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import { listProjectAgents, type ListProjectAgentsQuery } from "@/features/aiot/agent";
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

const toQuery = (
  searchParams: SearchParamsType,
): ListProjectAgentsQuery => {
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

  const { agents } = await listProjectAgents(
    projectId,
    { ...toQuery(searchParams), count: false },
  );

  const project = await getProject(projectId);

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6">
      <PageTitle
        showBack
        breadCrumbItems={[
          {
            label: "AIoT",
            path: routes.apps.aiot.index.path,
          },
          {
            label: "项目列表",
            path: routes.apps.aiot.project.index.path,
          },
          {
            label: `项目“${project.name}”的agents`,
            active: true,
          },
        ]}
      />
      <AgentProvider
        agents={agents ?? []}
        total={agents.length || 0}
        projectId={projectId}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <div className="flex min-h-0 grow flex-col gap-y-6">
          <AgentSearchBar />
          <AgentTable />
        </div>
      </AgentProvider>
    </div>
  );
}
