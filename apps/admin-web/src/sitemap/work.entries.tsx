import { ShopOutlined } from "@ant-design/icons";
import { Navigate } from "react-router-dom";

import { CharRankPage } from "src/containers/work/daily-dashboard/char-rank.page";
import { CharStatsPage } from "src/containers/work/daily-dashboard/char-stats.page";
import DailyDashboardLayout from "src/containers/work/daily-dashboard/daily-dashboard.layout";
import { DailyTimelinePage } from "src/containers/work/daily-dashboard/daily-timeline.page";
import { HourlyTimelinePage } from "src/containers/work/daily-dashboard/hourly-timeline.page";
import { WeeklyTimelinePage } from "src/containers/work/daily-dashboard/weekly-timeline.page";
import { CharDailyRankLegacyPage } from "src/containers/work/dashboard-legacy/char-daily-rank.page";
import { CharRankLegacyPage } from "src/containers/work/dashboard-legacy/char-rank.page";
import DailyDashboardLegacyLayout from "src/containers/work/dashboard-legacy/daily-dashboard.layout";
import { DailyTimelineLegacyPage } from "src/containers/work/dashboard-legacy/daily-timeline.page";
import { HourlyTimelineLegacyPage } from "src/containers/work/dashboard-legacy/hourly-timeline.page";
import { Entry } from "src/lib/react-sitemap";

const dailyDashboardEntries: Entry[] = [
  { index: true, element: <Navigate to="daily-timeline" replace /> },
  {
    title: "每日报告",
    path: "daily-timeline",
    no_breadcrumb: true,
    element: <DailyTimelinePage />,
  },
  {
    title: "每周报告",
    path: "weekly-timeline",
    no_breadcrumb: true,
    element: <WeeklyTimelinePage />,
  },
  {
    title: "角色热度排名",
    path: "char-rank",
    no_breadcrumb: true,
    element: <CharRankPage />,
  },
  {
    title: "角色每日活跃度",
    path: "char-stats",
    no_breadcrumb: true,
    element: <CharStatsPage />,
  },
  {
    title: "活跃度时序图",
    path: "hourly-timeline",
    no_breadcrumb: true,
    element: <HourlyTimelinePage />,
  },
];

const dailyDashboardLegacyEntries: Entry[] = [
  { index: true, element: <Navigate to="daily-timeline" replace /> },
  {
    title: "每日报告",
    path: "daily-timeline",
    no_breadcrumb: true,
    element: <DailyTimelineLegacyPage />,
  },
  {
    title: "角色热度排名",
    path: "char-rank",
    no_breadcrumb: true,
    element: <CharRankLegacyPage />,
  },
  {
    title: "角色每日活跃度",
    path: "char-daily-rank",
    no_breadcrumb: true,
    element: <CharDailyRankLegacyPage />,
  },
  {
    title: "活跃度时序图",
    path: "hourly-timeline",
    no_breadcrumb: true,
    element: <HourlyTimelineLegacyPage />,
  },
];

export const workEntries: Entry[] = [
  {
    title: "Pal 运营",
    path: "work",
    icon: <ShopOutlined />,
    children: [
      { index: true, element: <Navigate to="dashboard-legacy" replace /> },
      {
        title: "日活数据",
        path: "dashboard-legacy",
        isLeaf: true,
        children: [
          {
            element: <DailyDashboardLegacyLayout entities={dailyDashboardLegacyEntries} />,
            children: dailyDashboardLegacyEntries,
          },
        ],
      },
      {
        title: "日活数据看板",
        path: "daily-dashboard",
        isLeaf: true,
        children: [
          {
            element: <DailyDashboardLayout entities={dailyDashboardEntries} />,
            children: dailyDashboardEntries,
          },
        ],
      },
    ],
  },
];
