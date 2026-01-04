import { UserOutlined } from "@ant-design/icons";
import { Navigate } from "react-router-dom";

// import { DEBUG_ENABLED } from 'src/config';
// import MockPage from 'src/containers/debug/mock/mock.page';
// import DocumentsManagePage from 'src/containers/official-op/documents-manage/documents-manage.page';
// import LeadsListPage from 'src/containers/official-op/leads/leads.page';
// import WebsiteContentPage from 'src/containers/official-op/website-content/website-content.page';
import OrganizationListPage from "src/containers/organization/organization-list.page";
import OrganizationLayoutTitle from "src/containers/organization/organization.layout.title";
import OrganizationUserDetailLayout from "src/containers/organization/organization.user.detail.layout";
import OrganizationUserEditPage from "src/containers/organization/organization.user.edit.page";
import OrganizationUserInfoPage from "src/containers/organization/organization.user.info.page";
import ChangePasswordPage from "src/containers/personal/change-password.page";
import ProfileEditPage from "src/containers/personal/profile.edit.page";
import { Entry } from "src/lib/react-sitemap";

import { aiotEntries } from "./aiot.entries";
import { palMgtEntries } from "./pal-mgt.entries";
import { portalEntries } from "./portal.entries";
import { productMgtEntries } from "./product-mgt.entries";
import { pushEntries } from "./push.entries";
import { workEntries } from "./work.entries";

const organizationUsersEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    path: "info",
    no_breadcrumb: true,
    element: <OrganizationUserInfoPage />,
  },
];

export const mainEntries: Entry[] = [
  ...palMgtEntries,
  ...productMgtEntries,
  ...workEntries,
  ...portalEntries,
  {
    path: "personal",
    isLeaf: true,
    children: [
      {
        title: "个人中心",
        children: [
          { index: true, element: <Navigate to="change-password" replace /> },
          {
            title: "修改密码",
            path: "change-password",
            element: <ChangePasswordPage />,
          },
          {
            title: "编辑用户信息",
            path: "profile",
            element: <ProfileEditPage />,
          },
        ],
      },
    ],
  },
  ...aiotEntries,
  ...pushEntries,
  {
    title: "用户管理",
    path: "organization",
    icon: <UserOutlined />,
    isLeaf: true,
    children: [
      {
        index: true,
        element: <OrganizationListPage />,
        customLayoutTitle: OrganizationLayoutTitle,
      },
      {
        path: "user",
        children: [
          {
            path: ":id",
            title: "用户详情",
            crumbRender: (params) => [
              {
                title: `${params.id.slice(-6)}`,
                path: `user/${params.id}/info`,
              },
              {
                title: `详情`,
              },
            ],
            element: <OrganizationUserDetailLayout entities={organizationUsersEntries} />,
            children: organizationUsersEntries,
          },
          {
            path: "new",
            title: "新建",
            element: <OrganizationUserEditPage />,
          },
          {
            path: "edit",
            children: [
              {
                path: ":id",
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `user/${params.id}/info`,
                  },
                  {
                    title: `编辑`,
                  },
                ],
                element: <OrganizationUserEditPage />,
              },
            ],
          },
        ],
      },
    ],
  },
  // {
  //   title: '官网运营',
  //   path: 'official-op',
  //   icon: <HomeOutlined />,
  //   children: [
  //     { index: true, element: <Navigate to="leads" replace /> },
  //     {
  //       title: '订阅邮箱',
  //       path: 'leads',
  //       element: <LeadsListPage />,
  //     },
  //     {
  //       title: '官网内容',
  //       path: 'website-content',
  //       children: [
  //         { index: true, element: <Navigate to="home-page" replace /> },
  //         {
  //           path: 'home-page',
  //           element: <WebsiteContentPage />,
  //         },
  //         {
  //           path: 'product-page',
  //           element: <WebsiteContentPage />,
  //         },
  //         {
  //           path: 'application-page',
  //           element: <WebsiteContentPage />,
  //         },
  //         {
  //           path: 'giztoy-application-page',
  //           element: <WebsiteContentPage />,
  //         },
  //         {
  //           path: 'aboutus-page',
  //           element: <WebsiteContentPage />,
  //         },
  //         {
  //           path: 'support-page',
  //           element: <WebsiteContentPage />,
  //         },
  //         {
  //           path: 'shop-page',
  //           element: <WebsiteContentPage />,
  //         },
  //       ],
  //     },
  //     {
  //       title: '文档设置',
  //       path: 'documents',
  //       element: <DocumentsManagePage />,
  //     },
  //     { title: 'cms文章列表', path: 'cms', element: <div>cms文章列表</div> },
  //   ],
  // },
  // DEBUG_ENABLED && {
  //   title: '调试',
  //   path: 'debug',
  //   icon: <BugOutlined />,
  //   children: [
  //     { index: true, element: <Navigate to="mock" replace /> },
  //     { title: '模拟数据', path: 'mock', element: <MockPage /> },
  //   ],
  // },
];
