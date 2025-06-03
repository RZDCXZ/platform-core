/* eslint-disable import/order */
import { SmileOutlined } from '@ant-design/icons';
import { Navigate } from 'react-router-dom';

import RebuildAccessPolicyPage from 'src/containers/pal-mgt/access-policy/access-policy-rebuild.page';
import AccessPolicyDebugPage from 'src/containers/pal-mgt/access-policy/access-policy.debug';
import AccessPolicyDetailLayout from 'src/containers/pal-mgt/access-policy/access-policy.detail.layout';
import AccessPolicyInfoPage from 'src/containers/pal-mgt/access-policy/access-policy.info';
import AccessPolicyListPage from 'src/containers/pal-mgt/access-policy/access-policy.list.page';
import PolicyEditorPage from 'src/containers/pal-mgt/access-policy/policy.editor.page';
import AchievementEditorPage from 'src/containers/pal-mgt/achievements/achievement-editor.page';
import AchievementsPage from 'src/containers/pal-mgt/achievements/achievement-list.page';
import AchievementProgressListPage from 'src/containers/pal-mgt/achievements/achievement-progress-list.page';
import AchievementTypeListPage from 'src/containers/pal-mgt/achievements/achievement-type-list.page';
import AchievementInfoPage from 'src/containers/pal-mgt/achievements/achievement.info.page';
import CampaignDebugPage from 'src/containers/pal-mgt/campaigns/campaigns-debug.page';
import CampaignInfoPage from 'src/containers/pal-mgt/campaigns/campaigns-info.page';
import CampaignEditorPage from 'src/containers/pal-mgt/campaigns/campaigns.editor.page';
import CampaignDetailLayout from 'src/containers/pal-mgt/campaigns/campaigns.layout';
import CampaignsListPage from 'src/containers/pal-mgt/campaigns/campaigns.list.page';
import CharacterDebugPage from 'src/containers/pal-mgt/character/character-debuge.page';
import CharacterInfoPage from 'src/containers/pal-mgt/character/character-info.page';
import CharacterListPage from 'src/containers/pal-mgt/character/character-list.page';
import CharacterPresetPromptEditorPage from 'src/containers/pal-mgt/character/character-preset-prompt-editor.page';
import CharacterPresetPromptInfo from 'src/containers/pal-mgt/character/character-preset-prompt.info';
import PresetPromptPage from 'src/containers/pal-mgt/character/character-preset-prompt.page';
import CharacterTagsPage from 'src/containers/pal-mgt/character/character-tags.page';
import CharacterDetailLayout from 'src/containers/pal-mgt/character/character.detail.layout';
import CharacterEditorPage from 'src/containers/pal-mgt/character/character.editor.page';
import ChatTopicDetailLayout from 'src/containers/pal-mgt/chat-topic/chat-topic-detail.layout';
import ChatTopicDebugPage from 'src/containers/pal-mgt/chat-topic/chat-topic.debug';
import ChatTopicEditorPage from 'src/containers/pal-mgt/chat-topic/chat-topic.editor.page';
import ChatTopicInfoPage from 'src/containers/pal-mgt/chat-topic/chat-topic.info';
import ChatTopicListPage from 'src/containers/pal-mgt/chat-topic/chat-topic.list.page';
import DeviceGiftCardDebugPage from 'src/containers/pal-mgt/device-gift-card/device-gift-card-debug.page';
import DeviceGiftCardInfoPage from 'src/containers/pal-mgt/device-gift-card/device-gift-card-info.page';
import DeviceGiftCardEditorPage from 'src/containers/pal-mgt/device-gift-card/device-gift-card.editor.page';
import DeviceGiftCardDetailLayout from 'src/containers/pal-mgt/device-gift-card/device-gift-card.layout';
import DeviceGiftCardsListPage from 'src/containers/pal-mgt/device-gift-card/device-gift-card.list.page';
import DeviceLogBackupDebugPage from 'src/containers/pal-mgt/device-log-backup/device-log-backup-debug.page';
import DeviceLogBackupDetailDebugPage from 'src/containers/pal-mgt/device-log-backup/device-log-backup-detail-debug.page';
import DeviceLogBackupDetailInfoPage from 'src/containers/pal-mgt/device-log-backup/device-log-backup-detail-info.page';
import DeviceLogBackupDetailListDetailLayout from 'src/containers/pal-mgt/device-log-backup/device-log-backup-detail-list-detail.layout';
import DeviceLogBackupDetailResourcePage from 'src/containers/pal-mgt/device-log-backup/device-log-backup-detail-resource.page';
import DeviceLogBackupDetailLayout from 'src/containers/pal-mgt/device-log-backup/device-log-backup-detail.layout';
import DeviceLogBackupDetailListPage from 'src/containers/pal-mgt/device-log-backup/device-log-backup-detail.list.page';
import DeviceLogBackupListPage from 'src/containers/pal-mgt/device-log-backup/device-log-backup.list.page';
import DeviceLogTimelineListPage from 'src/containers/pal-mgt/device-log-timeline/device-log-timeline.list.page';
import DeviceLogDebugPage from 'src/containers/pal-mgt/device-log/device-log-debug.page';
import DeviceLogDetailLayout from 'src/containers/pal-mgt/device-log/device-log-detail.layout';
import DeviceLogInfoPage from 'src/containers/pal-mgt/device-log/device-log-info.page';
import DeviceLogResourcePage from 'src/containers/pal-mgt/device-log/device-log-resource.page';
import DeviceLogListPage from 'src/containers/pal-mgt/device-log/device-log.list.page';
import DgcGenRecordEditor from 'src/containers/pal-mgt/dgc-gen-record/dgc-gen-record.editor.page';
import DgcGenRecordPage from 'src/containers/pal-mgt/dgc-gen-record/dgc-gen-record.page';
import FeedbackDebugPage from 'src/containers/pal-mgt/feedbacks/feedback-debug.page';
import FeedbackDetailLayout from 'src/containers/pal-mgt/feedbacks/feedback-detail.layout';
import FeedbackInfoPage from 'src/containers/pal-mgt/feedbacks/feedback-info.page';
import FeedbackListPage from 'src/containers/pal-mgt/feedbacks/feedback.list.page';
import FigurineCardGenRecordEditor from 'src/containers/pal-mgt/figurine-card-gen-record/figurine-card-gen-record.editor.page';
import FigurineCardGenRecordListPage from 'src/containers/pal-mgt/figurine-card-gen-record/figurine-card-gen-record.list.page';
import FigurineCardDetailLayout from 'src/containers/pal-mgt/figurine-card/figurine-card-detail.layout';
import FigurineCardRedeemPage from 'src/containers/pal-mgt/figurine-card/figurine-card-redeem.page';
import FigurineCardDebugPage from 'src/containers/pal-mgt/figurine-card/figurine-card.debug';
import FigurineCardInfoPage from 'src/containers/pal-mgt/figurine-card/figurine-card.info';
import FigurineCardListPage from 'src/containers/pal-mgt/figurine-card/figurine-card.list.page';
import FigurineCardEditorPage from 'src/containers/pal-mgt/figurine-card/figurine.editor.page';
import FigurineDetailLayout from 'src/containers/pal-mgt/figurine/figurine-detail.layout';
import FigurineDebugPage from 'src/containers/pal-mgt/figurine/figurine.debug';
import FigurineEditorPage from 'src/containers/pal-mgt/figurine/figurine.editor.page';
import FigurineInfoPage from 'src/containers/pal-mgt/figurine/figurine.info';
import FigurineListPage from 'src/containers/pal-mgt/figurine/figurine.list.page';
import GearCheckInListPage from 'src/containers/pal-mgt/gear-checkin/gear-checkin-list.page';
import GearCheckInDebugPage from 'src/containers/pal-mgt/gear-checkin/gear-checkin.debug';
import GearCheckInDetailLayout from 'src/containers/pal-mgt/gear-checkin/gear-checkin.detail.layout';
import GearCheckInEditor from 'src/containers/pal-mgt/gear-checkin/gear-checkin.editor';
import GearCheckInInfoPage from 'src/containers/pal-mgt/gear-checkin/gear-checkin.info';
import InboxMessageListPage from 'src/containers/pal-mgt/inbox-message/inbox-message-list.page';
import InboxMessageInfoPage from 'src/containers/pal-mgt/inbox-message/inbox-messages-info.page';
import InboxMessageDetailLayout from 'src/containers/pal-mgt/inbox-message/inbox-messages.layout';
import OrderDebugPage from 'src/containers/pal-mgt/order/order-debug.page';
import OrderDetailLayout from 'src/containers/pal-mgt/order/order-detail.layout';
import OrderInfoPage from 'src/containers/pal-mgt/order/order-info.page';
import OrderListPage from 'src/containers/pal-mgt/order/order-list.page';
import PaymentDebugPage from 'src/containers/pal-mgt/payment/payment-debug.page';
import PaymentDetailLayout from 'src/containers/pal-mgt/payment/payment-detail.layout';
import PaymentInfoPage from 'src/containers/pal-mgt/payment/payment-info.page';
import PaymentListPage from 'src/containers/pal-mgt/payment/payment-list.page';
import PlanEditorPage from 'src/containers/pal-mgt/plan/plan.editor.page';
import PlanInfoPage from 'src/containers/pal-mgt/plan/plan.info.page';
import PlanListPage from 'src/containers/pal-mgt/plan/plan.list.page';
import PublishMessageInfoPage from 'src/containers/pal-mgt/publish-messages/publish-messages-info.page';
import PublishMessageEditorPage from 'src/containers/pal-mgt/publish-messages/publish-messages.editor.page';
import PublishMessageDetailLayout from 'src/containers/pal-mgt/publish-messages/publish-messages.layout';
import PublishMessageListPage from 'src/containers/pal-mgt/publish-messages/publish-messages.list.page';
import ReportListPage from 'src/containers/pal-mgt/reports/report-list.page';
import SubscriptionDebugPage from 'src/containers/pal-mgt/subscription/subscription-debug.page';
import SubscriptionDetailLayout from 'src/containers/pal-mgt/subscription/subscription-detail.layout';
import SubscriptionInfoPage from 'src/containers/pal-mgt/subscription/subscription-info.page';
import SubscriptionListPage from 'src/containers/pal-mgt/subscription/subscription-list.page';
import TriggerDebugPage from 'src/containers/pal-mgt/trigger/trigger-debuge';
import TriggerDetailLayout from 'src/containers/pal-mgt/trigger/trigger.detail.layout';
import TriggerEditor from 'src/containers/pal-mgt/trigger/trigger.editor';
import TriggerInfoPage from 'src/containers/pal-mgt/trigger/trigger.info';
import TriggerPage from 'src/containers/pal-mgt/trigger/trigger.list.page';
import TtsModelDetailPage from 'src/containers/pal-mgt/tts-model/tts-model.detail.page';
import TTSModelEditorPage from 'src/containers/pal-mgt/tts-model/tts-model.editor.page';
import TTSModelListPage from 'src/containers/pal-mgt/tts-model/tts-model.list.page';
import TunedLLMEditorPage from 'src/containers/pal-mgt/tuned-llm/tuned-llm.editor.page';
import TunedLLmInfoPage from 'src/containers/pal-mgt/tuned-llm/tuned-llm.info.page';
import TunedLLMListPage from 'src/containers/pal-mgt/tuned-llm/tuned-llm.list.page';
import UserCheckInListPage from 'src/containers/pal-mgt/user-checkin/user-checkin-list.page';
import UserCheckInDebugPage from 'src/containers/pal-mgt/user-checkin/user-checkin.debug';
import UserCheckInDetailLayout from 'src/containers/pal-mgt/user-checkin/user-checkin.detail.layout';
import UserCheckInEditor from 'src/containers/pal-mgt/user-checkin/user-checkin.editor';
import UserCheckInInfoPage from 'src/containers/pal-mgt/user-checkin/user-checkin.info';
import UserFigurineTokenDetailLayout from 'src/containers/pal-mgt/user-figurine-token/user-figurine-token-detail.layout';
import UserFigurineTokenTransferPage from 'src/containers/pal-mgt/user-figurine-token/user-figurine-token-transfer.page';
import UserFigurineTokenDebugPage from 'src/containers/pal-mgt/user-figurine-token/user-figurine-token.debug';
import UserFigurineTokenEditorPage from 'src/containers/pal-mgt/user-figurine-token/user-figurine-token.editor.page';
import UserFigurineTokenInfoPage from 'src/containers/pal-mgt/user-figurine-token/user-figurine-token.info';
import UserFigurineTokenListPage from 'src/containers/pal-mgt/user-figurine-token/user-figurine-token.list.page';
import MembershipEditPage from 'src/containers/pal-mgt/user/membership.editor';
import RedeemGiftCardPage from 'src/containers/pal-mgt/user/redeem-gift-card.page';
import UserDebugPage from 'src/containers/pal-mgt/user/user-debug.page';
import UserDetailLayout from 'src/containers/pal-mgt/user/user-detail.layout';
import UserInfoPage from 'src/containers/pal-mgt/user/user-info.page';
import UserListPage from 'src/containers/pal-mgt/user/user-list.page';
import UserPaymentPage from 'src/containers/pal-mgt/user/user-payment.page';
import UserSubscriptionPage from 'src/containers/pal-mgt/user/user-subscription.page';
import PalVirtualDeviceBindPage from 'src/containers/pal-mgt/virtual-device/virtual-device-bind.page';
import PalVirtualDeviceDebugPage from 'src/containers/pal-mgt/virtual-device/virtual-device-debug.page';
import PalVirtualDeviceDetailLayout from 'src/containers/pal-mgt/virtual-device/virtual-device-detail.layout';
import PalVirtualDeviceEditorPage from 'src/containers/pal-mgt/virtual-device/virtual-device-editor.page';
import PalVirtualDeviceInfoPage from 'src/containers/pal-mgt/virtual-device/virtual-device-info.page';
import PalVirtualDeviceListPage from 'src/containers/pal-mgt/virtual-device/virtual-device-list.page';
import VoiceDetailPage from 'src/containers/pal-mgt/voice/voice.detail.page';
import VoiceEditorPage from 'src/containers/pal-mgt/voice/voice.editor.page';
import VoiceListPage from 'src/containers/pal-mgt/voice/voice.list.page';
import { Entry } from 'src/lib/react-sitemap';

export const userEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <UserInfoPage /> },
  { title: '套餐订阅', path: 'subscribe', no_breadcrumb: true, element: <UserSubscriptionPage /> },
  { title: '开通记录', path: 'payment', no_breadcrumb: true, element: <UserPaymentPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <UserDebugPage /> },
];

export const characterEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <CharacterInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <CharacterDebugPage /> },
];

export const triggerEntires: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <TriggerInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <TriggerDebugPage /> },
];

const deviceLogEntires: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '日志信息', path: 'info', no_breadcrumb: true, element: <DeviceLogInfoPage /> },
  { title: '涉及资源', path: 'resource', no_breadcrumb: true, element: <DeviceLogResourcePage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <DeviceLogDebugPage /> },
];

const feedbackEntires: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <FeedbackInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <FeedbackDebugPage /> },
];

const accessPolicyEntires: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <AccessPolicyInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <AccessPolicyDebugPage /> },
];

const deviceLogBackupDetailListEntities: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '日志信息', path: 'info', no_breadcrumb: true, element: <DeviceLogBackupDetailInfoPage /> },
  { title: '涉及资源', path: 'resource', no_breadcrumb: true, element: <DeviceLogBackupDetailResourcePage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <DeviceLogBackupDetailDebugPage /> },
];

const deviceLogBackupEntires: Entry[] = [
  { index: true, element: <Navigate to="debug" replace /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <DeviceLogBackupDebugPage /> },
  {
    title: '存档日志列表',
    path: 'device-logs',
    no_breadcrumb: true,
    element: <DeviceLogBackupDetailListPage />,
  },
];

const palVirtualDeviceEntires: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <PalVirtualDeviceInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <PalVirtualDeviceDebugPage /> },
];

const orderEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <OrderInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <OrderDebugPage /> },
];

const subscriptionEntries: Entry[] = [
  { index: true },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <SubscriptionInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <SubscriptionDebugPage /> },
];

const paymentEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <PaymentInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <PaymentDebugPage /> },
];

const userCheckInEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <UserCheckInInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <UserCheckInDebugPage /> },
];

const gearCheckInEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <GearCheckInInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <GearCheckInDebugPage /> },
];

const chatTopicEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <ChatTopicInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <ChatTopicDebugPage /> },
];
const figurineEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <FigurineInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <FigurineDebugPage /> },
];

const publishMessageEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    path: 'info',
    no_breadcrumb: true,
    element: <PublishMessageInfoPage />,
  },
];

const campaignEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    title: '基本信息',
    path: 'info',
    no_breadcrumb: true,
    element: <CampaignInfoPage />,
  },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <CampaignDebugPage /> },
];

const deviceGiftCardEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    title: '基本信息',
    path: 'info',
    no_breadcrumb: true,
    element: <DeviceGiftCardInfoPage />,
  },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <DeviceGiftCardDebugPage /> },
];
const figurineCardEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    title: '基本信息',
    path: 'info',
    no_breadcrumb: true,
    element: <FigurineCardInfoPage />,
  },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <FigurineCardDebugPage /> },
];
const userFigurineTokenEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    title: '基本信息',
    path: 'info',
    no_breadcrumb: true,
    element: <UserFigurineTokenInfoPage />,
  },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <UserFigurineTokenDebugPage /> },
];

const inboxMessageEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    path: 'info',
    no_breadcrumb: true,
    element: <InboxMessageInfoPage />,
  },
];

export const palMgtEntries: Entry[] = [
  {
    title: 'Pal 管理',
    path: 'pal',
    icon: <SmileOutlined />,
    children: [
      { index: true, element: <Navigate to="users" replace /> },
      {
        title: '用户',
        path: 'users',
        isLeaf: true,
        children: [
          { index: true, element: <UserListPage /> },
          {
            crumbRender: (params) => [
              {
                title: `${params.id.slice(-6)}`,
                path: `${params.id}`,
              },
              {
                title: `编辑会员信息`,
              },
            ],
            path: ':id/edit-membership',
            title: '会员信息编辑',
            element: <MembershipEditPage />,
          },
          {
            path: ':id/redeem-gift-card',
            title: '兑换礼品卡',
            element: <RedeemGiftCardPage />,
          },
          {
            path: ':id',
            // 用户详情 layout，插入 menu 参数
            title: '用户详情',
            crumbRender: (params) => [
              {
                title: `${params.id.slice(-6)}`,
                path: `${params.id}`,
              },
              {
                title: `详情`,
              },
            ],
            element: <UserDetailLayout entries={userEntries} />,
            children: userEntries,
          },
        ],
      },
      {
        title: '虚拟设备',
        path: 'virtual-devices',
        isLeaf: true,
        children: [
          { index: true, element: <PalVirtualDeviceListPage /> },
          {
            path: 'new',
            title: '新建',
            element: <PalVirtualDeviceEditorPage />,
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
                element: <PalVirtualDeviceEditorPage />,
              },
            ],
          },
          {
            path: 'bind',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `绑定`,
                  },
                ],
                element: <PalVirtualDeviceBindPage />,
              },
            ],
          },
          {
            path: ':id',
            title: '虚拟设备详情',
            crumbRender: (params) => [
              {
                title: `${params.id.slice(-6)}`,
                path: `${params.id}`,
              },
              {
                title: `详情`,
              },
            ],
            element: <PalVirtualDeviceDetailLayout entities={palVirtualDeviceEntires} />,
            children: palVirtualDeviceEntires,
          },
        ],
      },
      {
        title: '日志',
        path: 'logs',
        children: [
          { index: true, element: <Navigate to="device-logs" replace /> },
          {
            title: '时间线',
            path: 'device-log-timeline',
            isLeaf: true,
            children: [{ index: true, element: <DeviceLogTimelineListPage /> }],
          },
          {
            title: '日志查询',
            path: 'device-logs',
            isLeaf: true,
            children: [
              { index: true, element: <DeviceLogListPage /> },
              {
                path: ':id',
                title: '设备日志详情',
                element: <DeviceLogDetailLayout entities={deviceLogEntires} />,
                children: deviceLogEntires,
              },
            ],
          },
          {
            title: '日志存档',
            path: 'device-log-backup',
            isLeaf: true,
            children: [
              { index: true, element: <DeviceLogBackupListPage /> },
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
                element: <DeviceLogBackupDetailLayout entities={deviceLogBackupEntires} />,
                children: deviceLogBackupEntires,
              },
              {
                title: '日志详情',
                element: <DeviceLogBackupDetailListDetailLayout entities={deviceLogBackupDetailListEntities} />,
                children: deviceLogBackupDetailListEntities,
                path: ':id/device-logs/:backupDeviceLogId',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `/${params.id}/device-logs`,
                  },
                  {
                    title: `日志详情`,
                  },
                ],
              },
            ],
          },
        ],
      },
      { title: '报告', path: 'reports', element: <ReportListPage /> },
      {
        title: '成就进度',
        path: 'achievement-schedule',
        element: <AchievementProgressListPage />,
      },
      {
        title: '会员',
        path: 'membership',
        children: [
          { index: true, element: <Navigate to="orders" replace /> },
          {
            title: '一次性订单',
            path: 'orders',
            isLeaf: true,
            children: [
              { index: true, element: <OrderListPage /> },
              {
                path: ':id',
                title: '订单详情',
                element: <OrderDetailLayout entities={orderEntries} />,
                children: orderEntries,
              },
            ],
          },
          {
            title: '订阅管理',
            path: 'subscriptions',
            isLeaf: true,
            children: [
              { index: true, element: <SubscriptionListPage /> },
              {
                path: ':id',
                title: '订阅详情',
                element: <SubscriptionDetailLayout entities={subscriptionEntries} />,
                children: subscriptionEntries,
              },
            ],
          },
          {
            title: '支付记录',
            path: 'payments',
            isLeaf: true,
            children: [
              { index: true, element: <PaymentListPage /> },
              {
                path: ':id',
                title: '支付详情',
                element: <PaymentDetailLayout entities={paymentEntries} />,
                children: paymentEntries,
              },
            ],
          },
          {
            title: '用户打卡记录',
            path: 'user-checkin',
            isLeaf: true,
            children: [
              { index: true, element: <UserCheckInListPage /> },
              {
                path: ':id',
                title: '用户打卡记录详情',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `详情`,
                  },
                ],
                element: <UserCheckInDetailLayout entities={userCheckInEntries} />,
                children: userCheckInEntries,
              },
              {
                path: 'new',
                title: '新建',
                element: <UserCheckInEditor />,
              },
            ],
          },
          {
            title: '设备打卡记录',
            path: 'gear-checkin',
            isLeaf: true,
            children: [
              { index: true, element: <GearCheckInListPage /> },
              {
                path: ':id',
                title: '设备打卡记录详情',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `详情`,
                  },
                ],
                element: <GearCheckInDetailLayout entities={gearCheckInEntries} />,
                children: gearCheckInEntries,
              },
              {
                path: 'new',
                title: '新建',
                element: <GearCheckInEditor />,
              },
            ],
          },
        ],
      },
      {
        title: 'GTM',
        path: 'gtm',
        children: [
          { index: true, element: <Navigate to="campaigns" replace /> },
          {
            title: '设备礼品卡促销',
            isLeaf: true,
            path: 'campaigns',
            children: [
              { index: true, element: <CampaignsListPage /> },
              {
                path: ':id',
                title: '促销详情',
                element: <CampaignDetailLayout entities={campaignEntries} />,
                children: campaignEntries,
              },
              {
                path: 'new',
                title: '新建促销',
                element: <CampaignEditorPage />,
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
                    element: <CampaignEditorPage />,
                  },
                ],
              },
            ],
          },
          {
            title: '设备礼品卡管理',
            isLeaf: true,
            path: 'device-gift-cards',
            children: [
              { index: true, element: <DeviceGiftCardsListPage /> },
              {
                path: ':id',
                title: '设备礼品卡详情',
                element: <DeviceGiftCardDetailLayout entities={deviceGiftCardEntries} />,
                children: deviceGiftCardEntries,
              },
              {
                path: 'new',
                title: '新建设备礼品卡',
                element: <DeviceGiftCardEditorPage />,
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
                    element: <DeviceGiftCardEditorPage />,
                  },
                ],
              },
            ],
          },
          {
            title: '设备礼品卡生成记录',
            isLeaf: true,
            path: 'dgc-gen-records',
            children: [
              { index: true, element: <DgcGenRecordPage /> },
              {
                path: 'new',
                title: '新建',
                element: <DgcGenRecordEditor />,
              },
            ],
          },
          {
            title: 'F 卡管理',
            isLeaf: true,
            path: 'figurine-cards',
            children: [
              { index: true, element: <FigurineCardListPage /> },
              {
                path: 'new',
                title: '新建',
                element: <FigurineCardEditorPage />,
              },
              {
                path: ':id',
                title: 'F 卡管理详情',
                element: <FigurineCardDetailLayout entities={figurineCardEntries} />,
                children: figurineCardEntries,
              },
              {
                path: 'redeem',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `兑换`,
                      },
                    ],
                    element: <FigurineCardRedeemPage />,
                  },
                ],
              },
            ],
          },
          {
            title: 'F 卡生成记录',
            isLeaf: true,
            path: 'figurine-card-gen-records',
            children: [
              { index: true, element: <FigurineCardGenRecordListPage /> },
              {
                path: 'new',
                title: '新建',
                element: <FigurineCardGenRecordEditor />,
              },
            ],
          },
        ],
      },
      {
        title: '潮玩',
        path: 'toys',
        children: [
          { index: true, element: <Navigate to="user-figurine-tokens" replace /> },
          {
            title: 'UFT',
            isLeaf: true,
            path: 'user-figurine-tokens',
            children: [
              { index: true, element: <UserFigurineTokenListPage /> },
              {
                path: ':id',
                title: 'UFT详情',
                element: <UserFigurineTokenDetailLayout entities={userFigurineTokenEntries} />,
                children: userFigurineTokenEntries,
              },
              {
                path: 'new',
                title: '新建',
                element: <UserFigurineTokenEditorPage />,
              },
              {
                path: 'edit',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `info/${params.id}`,
                      },
                      {
                        title: `编辑`,
                      },
                    ],
                    element: <UserFigurineTokenEditorPage />,
                  },
                ],
              },
              {
                path: 'transfer',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `转移`,
                      },
                    ],
                    element: <UserFigurineTokenTransferPage />,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: '通知',
        path: 'messages',
        children: [
          { index: true, element: <Navigate to="publish-messages" replace /> },
          {
            title: '通知管理',
            isLeaf: true,
            path: 'publish-messages',
            children: [
              { index: true, element: <PublishMessageListPage /> },
              {
                path: ':id',
                title: '通知详情',
                element: <PublishMessageDetailLayout entities={publishMessageEntries} />,
                children: publishMessageEntries,
              },
              {
                path: 'new',
                title: '新建通知',
                element: <PublishMessageEditorPage />,
              },
            ],
          },
          {
            title: '用户收件箱',
            isLeaf: true,
            path: 'inbox-messages',
            children: [
              { index: true, element: <InboxMessageListPage /> },
              {
                path: ':id',
                title: '用户收件箱',
                element: <InboxMessageDetailLayout entities={inboxMessageEntries} />,
                children: inboxMessageEntries,
              },
            ],
          },
        ],
      },
      {
        title: '用户反馈',
        path: 'feedbacks',
        isLeaf: true,
        children: [
          { index: true, element: <FeedbackListPage /> },
          {
            path: ':id',
            title: '反馈详情',
            element: <FeedbackDetailLayout entities={feedbackEntires} />,
            children: feedbackEntires,
          },
        ],
      },
      {
        title: '访问策略',
        path: 'access-policy',
        isLeaf: true,
        children: [
          { index: true, element: <AccessPolicyListPage /> },
          {
            path: ':id',
            title: '访问策略详情',
            element: <AccessPolicyDetailLayout entities={accessPolicyEntires} />,
            children: accessPolicyEntires,
          },
          {
            path: 'new',
            title: '新建',
            element: <PolicyEditorPage />,
          },
          {
            path: 'rebuild-from-uft',
            title: '同步小塑像访问策略',
            element: <RebuildAccessPolicyPage />,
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
                element: <PolicyEditorPage />,
              },
            ],
          },
        ],
      },
      {
        title: '触发器规则',
        path: 'trigger',
        isLeaf: true,
        children: [
          { index: true, element: <TriggerPage /> },
          {
            path: 'new',
            title: '新建',
            element: <TriggerEditor />,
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
                element: <TriggerEditor />,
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
            element: <TriggerDetailLayout entities={triggerEntires} />,
            children: triggerEntires,
          },
        ],
      },
      {
        title: '系统设置',
        path: 'setting',
        children: [
          { index: true, element: <Navigate to="characters" replace /> },
          {
            title: '角色',
            path: 'characters',
            children: [
              { index: true, element: <Navigate to="characters" replace /> },
              {
                title: '角色管理',
                path: 'characters',
                isLeaf: true,
                children: [
                  { index: true, element: <CharacterListPage /> },
                  {
                    path: 'new',
                    title: '新建',
                    element: <CharacterEditorPage />,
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
                        element: <CharacterEditorPage />,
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
                    element: <CharacterDetailLayout entities={characterEntries} />,
                    children: characterEntries,
                  },
                ],
              },
              {
                title: '预设提示词',
                path: 'hints',
                isLeaf: true,
                children: [
                  {
                    index: true,
                    element: <PresetPromptPage />,
                  },
                  {
                    path: 'new',
                    title: '新建',
                    element: <CharacterPresetPromptEditorPage />,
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
                        element: <CharacterPresetPromptEditorPage />,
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
                    element: <CharacterPresetPromptInfo />,
                  },
                ],
              },
              {
                title: '声音资源',
                path: 'voices',
                isLeaf: true,
                children: [
                  { index: true, element: <VoiceListPage /> },
                  {
                    path: 'new',
                    title: '新建',
                    element: <VoiceEditorPage />,
                  },
                  {
                    path: 'edit',
                    children: [
                      {
                        path: ':id',
                        crumbRender: (params) => [
                          {
                            title: `${params.id.slice(-6)}`,
                            path: `info/${params.id}`,
                          },
                          {
                            title: `编辑`,
                          },
                        ],
                        element: <VoiceEditorPage />,
                      },
                    ],
                  },
                  {
                    path: 'info',
                    children: [
                      {
                        path: ':id',
                        crumbRender: (params) => [
                          {
                            title: `${params.id.slice(-6)}`,
                            path: `info/${params.id}`,
                          },
                          {
                            title: `详情`,
                          },
                        ],
                        element: <VoiceDetailPage />,
                      },
                    ],
                  },
                ],
              },
              {
                title: '标签管理',
                path: 'tags',
                element: <CharacterTagsPage />,
              },
              {
                title: '聊天主题管理',
                path: 'chat-topics',
                isLeaf: true,
                children: [
                  { index: true, element: <ChatTopicListPage /> },
                  {
                    path: 'new',
                    title: '新建',
                    element: <ChatTopicEditorPage />,
                  },
                  {
                    path: 'edit',
                    children: [
                      {
                        path: ':id',
                        crumbRender: (params) => [
                          {
                            title: `${params.id.slice(-6)}`,
                            path: `info/${params.id}`,
                          },
                          {
                            title: `编辑`,
                          },
                        ],
                        element: <ChatTopicEditorPage />,
                      },
                    ],
                  },
                  {
                    path: ':id',
                    title: `详情`,
                    element: <ChatTopicDetailLayout entities={chatTopicEntries} />,
                    children: chatTopicEntries,
                  },
                ],
              },
              {
                title: '小塑像管理',
                path: 'figurines',
                isLeaf: true,
                children: [
                  { index: true, element: <FigurineListPage /> },
                  {
                    path: 'new',
                    title: '新建',
                    element: <FigurineEditorPage />,
                  },
                  {
                    path: 'edit',
                    children: [
                      {
                        path: ':id',
                        crumbRender: (params) => [
                          {
                            title: `${params.id.slice(-6)}`,
                            path: `info/${params.id}`,
                          },
                          {
                            title: `编辑`,
                          },
                        ],
                        element: <FigurineEditorPage />,
                      },
                    ],
                  },
                  {
                    path: ':id',
                    title: `详情`,
                    element: <FigurineDetailLayout entities={figurineEntries} />,
                    children: figurineEntries,
                  },
                ],
              },
            ],
          },
          {
            title: '模型',
            path: 'model',
            children: [
              { index: true, element: <Navigate to="tuned-llm" replace /> },
              {
                title: '预训练大模型',
                path: 'tuned-llm',
                isLeaf: true,
                children: [
                  {
                    index: true,
                    element: <TunedLLMListPage />,
                  },
                  {
                    path: 'new',
                    title: '新建',
                    element: <TunedLLMEditorPage />,
                  },
                  {
                    path: 'info',
                    children: [
                      {
                        path: ':id',
                        crumbRender: (params) => [
                          {
                            title: `${params.id.slice(-6)}`,
                            path: `info/${params.id}`,
                          },
                          {
                            title: `详情`,
                          },
                        ],
                        element: <TunedLLmInfoPage />,
                      },
                    ],
                  },
                  {
                    path: 'edit',
                    isLeaf: true,
                    children: [
                      {
                        path: ':id',
                        crumbRender: (params) => [
                          {
                            title: `${params.id.slice(-6)}`,
                            path: `info/${params.id}`,
                          },
                          {
                            title: `编辑`,
                          },
                        ],
                        element: <TunedLLMEditorPage />,
                      },
                    ],
                  },
                ],
              },
              {
                title: '声音模型',
                path: 'tts',
                isLeaf: true,
                children: [
                  {
                    index: true,
                    element: <TTSModelListPage />,
                  },
                  {
                    path: 'new',
                    title: '新建',
                    element: <TTSModelEditorPage />,
                  },
                  {
                    path: 'info',
                    children: [
                      {
                        path: ':id',
                        crumbRender: (params) => [
                          {
                            title: `${params.id.slice(-6)}`,
                            path: `info/${params.id}`,
                          },
                          {
                            title: `详情`,
                          },
                        ],
                        element: <TtsModelDetailPage />,
                      },
                    ],
                  },
                  {
                    path: 'edit',
                    isLeaf: true,
                    children: [
                      {
                        path: ':id',
                        crumbRender: (params) => [
                          {
                            title: `${params.id.slice(-6)}`,
                            path: `info/${params.id}`,
                          },
                          {
                            title: `编辑`,
                          },
                        ],
                        element: <TTSModelEditorPage />,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            title: '套餐管理',
            path: 'plans',
            isLeaf: true,
            // element: <PlanListPage />
            children: [
              { index: true, element: <PlanListPage /> },
              {
                path: 'new',
                title: '新建',
                element: <PlanEditorPage />,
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
                    element: <PlanEditorPage />,
                  },
                ],
              },
              {
                path: ':id',
                title: '套餐详情',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `详情`,
                  },
                ],
                element: <PlanInfoPage />,
              },
            ],
          },
          {
            title: '成就设置',
            path: 'achievements',
            isLeaf: true,
            children: [
              { index: true, element: <AchievementsPage /> },
              {
                path: 'class',
                title: '成就分类',
                element: <AchievementTypeListPage />,
              },
              {
                path: 'new',
                title: '新建',
                element: <AchievementEditorPage />,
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
                    element: <AchievementEditorPage />,
                  },
                ],
              },
              {
                path: ':id',
                title: '成就详情',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `详情`,
                  },
                ],
                element: <AchievementInfoPage />,
              },
            ],
          },
        ],
      },
    ],
  },
];
