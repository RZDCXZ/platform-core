import { DeploymentUnitOutlined } from "@ant-design/icons";
import { Navigate } from "react-router-dom";

import AgentDebugPage from "src/containers/aiot/agent/agent-debug.page";
import AgentDetailLayout from "src/containers/aiot/agent/agent-detail.layout";
import AgentInfoPage from "src/containers/aiot/agent/agent-info.page";
import AgentListPage from "src/containers/aiot/agent/agent-list.page";
import AgentEditorPage from "src/containers/aiot/agent/agent.editor.page";
import GearDebugPage from "src/containers/aiot/gear/gear-debug.page";
import GearDetailLayout from "src/containers/aiot/gear/gear-detail.layout";
import GearInfoPage from "src/containers/aiot/gear/gear-info.page";
import GearListPage from "src/containers/aiot/gear/gear-list.page";
import GearStatePage from "src/containers/aiot/gear/gear-state.page";
import GearEditorPage from "src/containers/aiot/gear/gear.editor.page";
import ProjectDetailLayout from "src/containers/aiot/project/project-detail.layout";
import ProjectInfoPage from "src/containers/aiot/project/project-info.page";
import ProjectListPage from "src/containers/aiot/project/project-list.page";
import ProjectEditorPage from "src/containers/aiot/project/project.editor.page";
import { Entry } from "src/lib/react-sitemap";

const projectEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    path: "info",
    no_breadcrumb: true,
    element: <ProjectInfoPage />,
  },
];

const gearEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    title: "基本信息",
    path: "info",
    no_breadcrumb: true,
    element: <GearInfoPage />,
  },
  {
    title: "实时状态",
    path: "state",
    no_breadcrumb: true,
    element: <GearStatePage />,
  },
  {
    title: "调试信息",
    path: "debug",
    no_breadcrumb: true,
    element: <GearDebugPage />,
  },
];

const agentEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    title: "基本信息",
    path: "info",
    no_breadcrumb: true,
    element: <AgentInfoPage />,
  },
  {
    title: "调试信息",
    path: "debug",
    no_breadcrumb: true,
    element: <AgentDebugPage />,
  },
];

export const aiotEntries: Entry[] = [
  {
    title: "AIoT",
    path: "aiot",
    icon: <DeploymentUnitOutlined />,
    children: [
      { index: true, element: <Navigate to="projects" replace /> },
      {
        title: "项目列表",
        path: "projects",
        isLeaf: true,
        children: [
          { index: true, element: <ProjectListPage /> },
          //----------- gear ---------
          {
            title: "设备列表",
            path: ":key/gears",
            crumbRender: (params) => [
              {
                title: `${params.key.slice(-6)}`,
                path: `${params.key}`,
              },
              {
                title: `设备列表`,
                path: `gears`,
              },
            ],
            element: <GearListPage />,
          },
          {
            title: "新建设备",
            path: ":key/gears/new",
            crumbRender: (params) => [
              {
                title: `${params.key.slice(-6)}`,
                path: `${params.key}`,
              },
              {
                title: `设备列表`,
                path: `gears`,
              },
              {
                title: `新建`,
              },
            ],
            element: <GearEditorPage />,
          },
          {
            title: "编辑设备",
            path: ":key/gears/edit",
            crumbRender: (params) => [
              {
                title: `${params.key.slice(-6)}`,
                path: `${params.key}`,
              },
              {
                title: `设备列表`,
                path: `gears`,
              },
              {
                title: `${params.gearId.slice(-6)}`,
                path: `${params.gearId}`,
              },
              {
                title: `编辑`,
              },
            ],
            children: [
              {
                path: ":gearId",
                element: <GearEditorPage />,
              },
            ],
          },
          {
            path: ":key/gears/:gearId",
            title: "设备详情",
            crumbRender: (params) => [
              {
                title: `${params.key.slice(-6)}`,
                path: `${params.key}`,
              },
              {
                title: `设备列表`,
                path: `gears`,
              },
              {
                title: `${params.gearId.slice(-6)}`,
                path: `${params.gearId}`,
              },
              {
                title: `详情`,
              },
            ],
            element: <GearDetailLayout entities={gearEntries} />,
            children: gearEntries,
          },
          //----------- gear ----------

          //----------- agent ---------
          {
            title: "agent列表",
            path: ":key/agents",
            crumbRender: (params) => [
              {
                title: `${params.key.slice(-6)}`,
                path: `${params.key}`,
              },
              {
                title: `agent列表`,
              },
            ],
            element: <AgentListPage />,
          },
          {
            title: "新建agent",
            path: ":key/agents/new",
            crumbRender: (params) => [
              {
                title: `${params.key.slice(-6)}`,
                path: `${params.key}`,
              },
              {
                title: `agent列表`,
                path: `agents`,
              },
              {
                title: `新建`,
              },
            ],
            element: <AgentEditorPage />,
          },
          {
            title: "编辑agent",
            path: ":key/agents/edit",
            crumbRender: (params) => [
              {
                title: `${params.key.slice(-6)}`,
                path: `${params.key}`,
              },
              {
                title: `agent列表`,
                path: `agents`,
              },
              {
                title: `${params.agentId.slice(-6)}`,
                path: `${params.agentId}`,
              },
              {
                title: `编辑`,
              },
            ],
            children: [
              {
                path: ":agentId",
                element: <AgentEditorPage />,
              },
            ],
          },
          {
            path: ":key/agents/:agentId",
            title: "agent详情",
            crumbRender: (params) => [
              {
                title: `${params.key.slice(-6)}`,
                path: `${params.key}`,
              },
              {
                title: `agent列表`,
                path: `agents`,
              },
              {
                title: `${params.agentId.slice(-6)}`,
                path: `${params.agentId}`,
              },
              {
                title: `详情`,
              },
            ],
            element: <AgentDetailLayout entities={agentEntries} />,
            children: agentEntries,
          },
          //----------- agent ---------

          {
            path: "new",
            title: "新建",
            element: <ProjectEditorPage />,
          },
          {
            path: "edit",
            children: [
              {
                path: ":key",
                crumbRender: (params) => [
                  {
                    title: `${params.key.slice(-6)}`,
                    path: `${params.key}`,
                  },
                  {
                    title: `编辑`,
                  },
                ],
                element: <ProjectEditorPage />,
              },
            ],
          },
          {
            path: ":key",
            title: "项目详情",
            crumbRender: (params) => [
              {
                title: `${params.key.slice(-6)}`,
                path: `${params.key}`,
              },
              {
                title: `详情`,
              },
            ],
            element: <ProjectDetailLayout entities={projectEntries} />,
            children: projectEntries,
          },
        ],
      },
    ],
  },
];
