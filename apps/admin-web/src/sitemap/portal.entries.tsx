/* eslint-disable import/order */
import { TeamOutlined } from '@ant-design/icons';
import { Navigate } from 'react-router-dom';

import EditAssignee from 'src/containers/portal/digital-content-draft/dcd-edit-assignee.page';
import DigitalContentDraftChangeStatusPage from 'src/containers/portal/digital-content-draft/digital-content-draft-change-status.page';
import DigitalContentDraftDebugPage from 'src/containers/portal/digital-content-draft/digital-content-draft-debug.page';
import EditAnnotation from 'src/containers/portal/digital-content-draft/digital-content-draft-edit-annotation.page';
import DigitalContentDraftInfoPage from 'src/containers/portal/digital-content-draft/digital-content-draft-info.page';
import DigitalContentDraftCreatePage from 'src/containers/portal/digital-content-draft/digital-content-draft.create.page';
import DigitalContentDraftDetailLayout from 'src/containers/portal/digital-content-draft/digital-content-draft.detail.layout';
import DigitalContentDraftEditorPage from 'src/containers/portal/digital-content-draft/digital-content-draft.editor.page';
import DigitalContentDraftListPage from 'src/containers/portal/digital-content-draft/digital-content-draft.list.page';
import PartnerDebugPage from 'src/containers/portal/partner/partner-debug.page';
import PartnerInfoPage from 'src/containers/portal/partner/partner-info.page';
import PartnerListPage from 'src/containers/portal/partner/partner-list.page';
import PartnerDetailLayout from 'src/containers/portal/partner/partner.detail.layout';
import PartnerEditor from 'src/containers/portal/partner/partner.editor';
import ResourceLabelDebugPage from 'src/containers/portal/resource-label/resource-label-debug.page';
import ResourceLabelInfoPage from 'src/containers/portal/resource-label/resource-label-info.page';
import ResourceLabelDetailLayout from 'src/containers/portal/resource-label/resource-label.detail.layout';
import ResourceLabelEditor from 'src/containers/portal/resource-label/resource-label.editor';
import ResourceLabelPage from 'src/containers/portal/resource-label/resource-label.page';
import ResourcePolicyDebugPage from 'src/containers/portal/resource-policy/resource-policy.debug';
import ResourcePolicyDetailLayout from 'src/containers/portal/resource-policy/resource-policy.detail.layout';
import ResourcePolicyEditorPage from 'src/containers/portal/resource-policy/resource-policy.editor.page';
import ResourcePolicyInfoPage from 'src/containers/portal/resource-policy/resource-policy.info';
import ResourcePolicyListPage from 'src/containers/portal/resource-policy/resource-policy.list.page';
import ResourceDebugPage from 'src/containers/portal/resource/resource-debug.page';
import ResourceInfoPage from 'src/containers/portal/resource/resource-info.page';
import ResourceDetailLayout from 'src/containers/portal/resource/resource.detail.layout';
import ResourceEditor from 'src/containers/portal/resource/resource.editor';
import ResourcePage from 'src/containers/portal/resource/resource.page';
import PortalAdEditPage from 'src/containers/portal/website-config/ad/portal-ad-edit.page';
import PortalAdPage from 'src/containers/portal/website-config/ad/portal-ad.page';
import PortalAppsEditPage from 'src/containers/portal/website-config/apps/portal-apps-edit.page';
import PortalAppsPage from 'src/containers/portal/website-config/apps/portal-apps.page';
import PortalInfoEditPage from 'src/containers/portal/website-config/info/portal-info-edit.page';
import PortalInfoPage from 'src/containers/portal/website-config/info/portal-info.page';
import PortalMenuEditPage from 'src/containers/portal/website-config/menu/portal-menu-edit.page';
import PortalMenuPage from 'src/containers/portal/website-config/menu/portal-menu.page';
import PortalWebsiteConfigLayout from 'src/containers/portal/website-config/portal-website-config.layout';
import { Entry } from 'src/lib/react-sitemap';

const resourceLabelEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <ResourceLabelInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <ResourceLabelDebugPage /> },
];

const resourceEntires: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <ResourceInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <ResourceDebugPage /> },
];

const partnerEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <PartnerInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <PartnerDebugPage /> },
];

const resourcePolicyEntires: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <ResourcePolicyInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <ResourcePolicyDebugPage /> },
];
const digitalContentDraftEntires: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <DigitalContentDraftInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <DigitalContentDraftDebugPage /> },
];
export const portalEntries: Entry[] = [
  {
    title: 'Portal',
    path: 'portal',
    icon: <TeamOutlined />,
    children: [
      { index: true, element: <Navigate to="partners" replace /> },
      {
        title: '合作伙伴管理',
        path: 'partners',
        isLeaf: true,
        children: [
          { index: true, element: <PartnerListPage /> },
          {
            path: 'new',
            title: '新建',
            element: <PartnerEditor />,
          },
          {
            path: 'edit',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `编辑`,
                  },
                ],
                element: <PartnerEditor />,
              },
            ],
          },
          {
            path: ':id',
            crumbRender: (params) => [
              {
                title: `${params.id.slice(-6)}`,
                path: `${params.id}`,
              },
              {
                title: `详情`,
              },
            ],
            element: <PartnerDetailLayout entities={partnerEntries} />,
            children: partnerEntries,
          },
        ],
      },
      {
        path: 'website-config',
        title: '设置',
        isLeaf: true,
        element: <PortalWebsiteConfigLayout />,
        children: [
          {
            path: 'base-info',
            element: <PortalInfoPage />,
          },
          {
            path: 'base-info/edit',
            element: <PortalInfoEditPage />,
          },
          {
            path: 'menu',
            element: <PortalMenuPage />,
          },
          {
            path: 'menu/edit',
            element: <PortalMenuEditPage />,
          },
          {
            path: 'ad',
            element: <PortalAdPage />,
          },
          {
            path: 'ad/edit',
            element: <PortalAdEditPage />,
          },
          {
            path: 'apps',
            element: <PortalAppsPage />,
          },
          {
            path: 'apps/edit',
            element: <PortalAppsEditPage />,
          },
          {
            path: '',
            element: <Navigate to="base-info" replace />,
          },
        ],
      },
      {
        title: '资源管理',
        path: 'resource-mgt',
        children: [
          {
            title: '资源',
            path: 'resources',
            isLeaf: true,
            children: [
              { index: true, element: <ResourcePage /> },
              {
                path: 'new',
                title: '新建',
                element: <ResourceEditor />,
              },
              {
                path: 'edit',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `编辑`,
                      },
                    ],
                    element: <ResourceEditor />,
                  },
                ],
              },
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `详情`,
                  },
                ],
                element: <ResourceDetailLayout entities={resourceEntires} />,
                children: resourceEntires,
              },
            ],
          },
          {
            title: '标签',
            path: 'labels',
            isLeaf: true,
            children: [
              { index: true, element: <ResourceLabelPage /> },
              {
                path: 'new',
                title: '新建',
                element: <ResourceLabelEditor />,
              },
              {
                path: 'edit',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `编辑`,
                      },
                    ],
                    element: <ResourceLabelEditor />,
                  },
                ],
              },
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `详情`,
                  },
                ],
                element: <ResourceLabelDetailLayout entities={resourceLabelEntries} />,
                children: resourceLabelEntries,
              },
            ],
          },
        ],
      },
      {
        title: '资源访问策略',
        path: 'resource-policy',
        isLeaf: true,
        children: [
          { index: true, element: <ResourcePolicyListPage /> },
          {
            path: ':id',
            title: '访问策略详情',
            element: <ResourcePolicyDetailLayout entities={resourcePolicyEntires} />,
            children: resourcePolicyEntires,
          },
          {
            path: 'new',
            title: '新建',
            element: <ResourcePolicyEditorPage />,
          },
          {
            path: 'edit',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `编辑`,
                  },
                ],
                element: <ResourcePolicyEditorPage />,
              },
            ],
          },
        ],
      },
      {
        title: '数字内容评审',
        path: 'digital-content-draft',
        isLeaf: true,
        children: [
          { index: true, element: <DigitalContentDraftListPage /> },
          {
            path: ':id',
            title: '数字内容评审详情',
            element: <DigitalContentDraftDetailLayout entities={digitalContentDraftEntires} />,
            children: digitalContentDraftEntires,
          },
          { path: 'new', title: '新建', element: <DigitalContentDraftCreatePage /> },
          {
            path: 'edit-assignee',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `分配评审人`,
                  },
                ],

                element: <EditAssignee />,
              },
            ],
          },
          {
            path: 'edit-annotation',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `编辑备注`,
                  },
                ],
                element: <EditAnnotation />,
              },
            ],
          },
          {
            path: 'change-status',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `修改评审状态`,
                  },
                ],
                element: <DigitalContentDraftChangeStatusPage />,
              },
            ],
          },
          {
            path: 'edit',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `编辑`,
                  },
                ],
                element: <DigitalContentDraftEditorPage />,
              },
            ],
          },
        ],
      },
    ],
  },
];
