import { FolderOpenOutlined } from '@ant-design/icons';
import { Navigate } from 'react-router-dom';

import ChannelDebugPage from 'src/containers/push/channel/channel-debug.page';
import ChannelInfoPage from 'src/containers/push/channel/channel-info.page';
import ChannelListPage from 'src/containers/push/channel/channel-list.page';
import ChannelStatus from 'src/containers/push/channel/channel-status.page';
import ChannelDetailLayout from 'src/containers/push/channel/channel.detail.layout';
import ChannelEditor from 'src/containers/push/channel/channel.editor';
import DeliveryRecordDebugPage from 'src/containers/push/delivery-record/delivery-record-debug.page';
import DeliveryRecordInfoPage from 'src/containers/push/delivery-record/delivery-record-info.page';
import DeliveryRecordListPage from 'src/containers/push/delivery-record/delivery-record-list.page';
import DeliveryRecordDetailLayout from 'src/containers/push/delivery-record/delivery-record.detail.layout';
import DeviceDebugPage from 'src/containers/push/device/device-debug.page';
import DeviceInfoPage from 'src/containers/push/device/device-info.page';
import DeviceListPage from 'src/containers/push/device/device-list.page';
import DeviceDetailLayout from 'src/containers/push/device/device.detail.layout';
import DeviceEditor from 'src/containers/push/device/device.editor';
import MessageDebugPage from 'src/containers/push/message/message-debug.page';
import MessageInfoPage from 'src/containers/push/message/message-info.page';
import MessageListPage from 'src/containers/push/message/message-list.page';
import MessageDetailLayout from 'src/containers/push/message/message.detail.layout';
import MessageEditor from 'src/containers/push/message/message.editor';
import PushProjectDebugPage from 'src/containers/push/project/project-debug.page';
import PushProjectInfoPage from 'src/containers/push/project/project-info.page';
import PushProjectListPage from 'src/containers/push/project/project-list.page';
import PushProjectStatus from 'src/containers/push/project/project-status.page';
import PushProjectDetailLayout from 'src/containers/push/project/project.detail.layout';
import PushProjectEditor from 'src/containers/push/project/project.editor';
import ProviderDebugPage from 'src/containers/push/provider/provider-debug.page';
import ProviderInfoPage from 'src/containers/push/provider/provider-info.page';
import ProviderListPage from 'src/containers/push/provider/provider-list.page';
import ProviderStatus from 'src/containers/push/provider/provider-status.page';
import ProviderDetailLayout from 'src/containers/push/provider/provider.detail.layout';
import ProviderEditor from 'src/containers/push/provider/provider.editor';
import RecipientDebugPage from 'src/containers/push/recipient/recipient-debug.page';
import RecipientInfoPage from 'src/containers/push/recipient/recipient-info.page';
import RecipientListPage from 'src/containers/push/recipient/recipient-list.page';
import RecipientDetailLayout from 'src/containers/push/recipient/recipient.detail.layout';
import RecipientEditor from 'src/containers/push/recipient/recipient.editor';
import SMSTemplateDebugPage from 'src/containers/push/sms-template/sms-template-debug.page';
import SMSTemplateInfoPage from 'src/containers/push/sms-template/sms-template-info.page';
import SMSTemplateListPage from 'src/containers/push/sms-template/sms-template-list.page';
import SMSTemplateDetailLayout from 'src/containers/push/sms-template/sms-template.detail.layout';
import SMSTemplateEditor from 'src/containers/push/sms-template/sms-template.editor';
import { Entry } from 'src/lib/react-sitemap';

const pushProjectEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <PushProjectInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <PushProjectDebugPage /> },
];
const channelEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <ChannelInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <ChannelDebugPage /> },
];
const deliveryRecordEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <DeliveryRecordInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <DeliveryRecordDebugPage /> },
];
const deviceEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <DeviceInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <DeviceDebugPage /> },
];
const recipientEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <RecipientInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <RecipientDebugPage /> },
];
const messageEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <MessageInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <MessageDebugPage /> },
];
const providerEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <ProviderInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <ProviderDebugPage /> },
];
const smsTemplateEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <SMSTemplateInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <SMSTemplateDebugPage /> },
];

export const pushEntries: Entry[] = [
  {
    title: 'Push',
    path: 'push',
    icon: <FolderOpenOutlined />,
    children: [
      { index: true, element: <Navigate to="projects" replace /> },
      {
        title: '项目管理',
        path: 'projects',
        isLeaf: true,
        children: [
          { index: true, element: <PushProjectListPage /> },
          {
            path: 'new',
            title: '新建',
            element: <PushProjectEditor />,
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
                element: <PushProjectEditor />,
              },
            ],
          },
          {
            path: 'project-status',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `修改状态`,
                  },
                ],
                element: <PushProjectStatus />,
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
            element: <PushProjectDetailLayout entities={pushProjectEntries} />,
            children: pushProjectEntries,
          },
        ],
      },
      {
        title: '消息管理',
        path: 'messages',
        isLeaf: true,
        children: [
          { index: true, element: <MessageListPage /> },
          {
            path: 'new',
            title: '新建',
            element: <MessageEditor />,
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
                element: <MessageEditor />,
              },
            ],
          },
          // {
          //   path: 'channel-status',
          //   children: [
          //     {
          //       path: ':id',
          //       crumbRender: (params) => [
          //         {
          //           title: `${params.id.slice(-6)}`,
          //           path: `${params.id}`,
          //         },
          //         {
          //           title: `修改状态`,
          //         },
          //       ],
          //       element: <ChannelStatus />,
          //     },
          //   ],
          // },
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
            element: <MessageDetailLayout entities={messageEntries} />,
            children: messageEntries,
          },
        ],
      },
      {
        title: '投递记录',
        path: 'delivery-records',
        isLeaf: true,
        children: [
          { index: true, element: <DeliveryRecordListPage /> },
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
            element: <DeliveryRecordDetailLayout entities={deliveryRecordEntries} />,
            children: deliveryRecordEntries,
          },
        ],
      },
      {
        title: '渠道管理',
        path: 'channels',
        isLeaf: true,
        children: [
          { index: true, element: <ChannelListPage /> },
          {
            path: 'new',
            title: '新建',
            element: <ChannelEditor />,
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
                element: <ChannelEditor />,
              },
            ],
          },
          {
            path: 'channel-status',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `修改状态`,
                  },
                ],
                element: <ChannelStatus />,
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
            element: <ChannelDetailLayout entities={channelEntries} />,
            children: channelEntries,
          },
        ],
      },
      {
        title: '提供商管理',
        path: 'providers',
        isLeaf: true,
        children: [
          { index: true, element: <ProviderListPage /> },
          {
            path: 'new',
            title: '新建',
            element: <ProviderEditor />,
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
                element: <ProviderEditor />,
              },
            ],
          },
          {
            path: 'provider-status',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `修改状态`,
                  },
                ],
                element: <ProviderStatus />,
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
            element: <ProviderDetailLayout entities={providerEntries} />,
            children: providerEntries,
          },
        ],
      },
      {
        title: '短信模版',
        path: 'sms-templates',
        isLeaf: true,
        children: [
          { index: true, element: <SMSTemplateListPage /> },
          {
            path: 'new',
            title: '新建',
            element: <SMSTemplateEditor />,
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
                element: <SMSTemplateEditor />,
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
            element: <SMSTemplateDetailLayout entities={smsTemplateEntries} />,
            children: smsTemplateEntries,
          },
        ],
      },
      {
        title: '用户设备管理',
        path: 'devices',
        isLeaf: true,
        children: [
          { index: true, element: <DeviceListPage /> },
          {
            path: 'new',
            title: '新建',
            element: <DeviceEditor />,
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
                element: <DeviceEditor />,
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
            element: <DeviceDetailLayout entities={deviceEntries} />,
            children: deviceEntries,
          },
        ],
      },
      {
        title: '收件人管理',
        path: 'recipients',
        isLeaf: true,
        children: [
          { index: true, element: <RecipientListPage /> },
          {
            path: 'new',
            title: '新建',
            element: <RecipientEditor />,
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
                element: <RecipientEditor />,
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
            element: <RecipientDetailLayout entities={recipientEntries} />,
            children: recipientEntries,
          },
        ],
      },
    ],
  },
];
