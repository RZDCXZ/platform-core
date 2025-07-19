import { CheckOutlined, ClockCircleOutlined, LoadingOutlined, WarningOutlined } from '@ant-design/icons';
import { Button, Card, Collapse, message, Modal } from 'antd';
import { concat } from 'lodash';
import React from 'react';
import { useNavigate } from 'react-router-dom';

import {
  clearCollections,
  cookAccessPolicy,
  cookAchievementProgress,
  cookAchievements,
  cookAchievementTypes,
  cookAdminUsers,
  cookCampaigns,
  cookDeviceAuth,
  cookDeviceGiftCards,
  cookDeviceLogs,
  cookDeviceMfrs,
  cookDevices,
  cookDeviceSellers,
  cookDeviceSeries,
  cookDingGuaGua,
  cookEinstein,
  cookElsa,
  cookEmployee,
  cookFeedbacks,
  cookHourlyCharAgg,
  cookHourlyCharAggLegacy,
  cookJudyHopps,
  cookLeads,
  cookMaterials,
  cookMIITLicenses,
  cookNamespaces,
  cookOrders,
  cookPartnerUsers,
  cookPayments,
  cookPeppaPig,
  cookPlans,
  cookPresetPrompts,
  cookProducts,
  cookProjects,
  cookPublishMessages,
  cookReports,
  cookResellers,
  cookStockExpert,
  cookSubscriptions,
  cookUsers,
  cookVirtualDevices,
} from 'src/features/mock';
import { cookChatTopics } from 'src/features/mock/mock/chat-topics';
import { cookDeviceLogBackups } from 'src/features/mock/mock/device-log-backup';
import { cookDigitalContentDraft } from 'src/features/mock/mock/digital-content-draft';
import { cookDiscountOrderTickets } from 'src/features/mock/mock/discount-order-ticket';
import { cookFigurines } from 'src/features/mock/mock/figurine';
import { cookFigurineCards } from 'src/features/mock/mock/figurine-card';
import { cookFigurineCardGenRecords } from 'src/features/mock/mock/figurine-card-gen-record';
import { cookPartner } from 'src/features/mock/mock/partner';
import { cookPortalWebsiteConfig } from 'src/features/mock/mock/portal';
import { cookDeliveryRecords } from 'src/features/mock/mock/push/delivery-record';
import { cookPushDevices } from 'src/features/mock/mock/push/device';
import { cookPushMessages } from 'src/features/mock/mock/push/message';
import { cookPushProjects } from 'src/features/mock/mock/push/project';
import { cookPushProviders } from 'src/features/mock/mock/push/provider';
import { cookRecipients } from 'src/features/mock/mock/push/recipient';
import { cookSMSSignatures } from 'src/features/mock/mock/push/sms-signature';
import { cookSMSTemplates } from 'src/features/mock/mock/push/sms-template';
import { cookResource } from 'src/features/mock/mock/resource';
import { cookResourcePolicy } from 'src/features/mock/mock/resource-policy';
import { cookResourceLabel } from 'src/features/mock/mock/resourceLabel';
import { cookUserFigurineTokens } from 'src/features/mock/mock/user-figurine-token';
import { useSlice } from 'src/lib/react-slice';

type Step = {
  id: string;
  name: string;
  status: 'waiting' | 'in-progress' | 'successed' | 'failed';
  outPuts?: string[];
  handle: Function;
};

type State = {
  steps: Step[];
  status: 'waiting' | 'in-progress' | 'successed' | 'failed';
  currentStep?: Step;
};

type StepFailedPayload = {
  step: Step;
  error?: string;
};

const initState: State = {
  steps: [
    { id: 'clear-collections', name: '清理数据库', status: 'waiting', handle: clearCollections },
    { id: 'init-namespaces', name: '初始化组织架构', status: 'waiting', handle: cookNamespaces },
    { id: 'init-users', name: '初始化 C 端用户', status: 'waiting', handle: cookUsers },
    { id: 'init-admins', name: '初始化管理员', status: 'waiting', handle: cookAdminUsers },
    { id: 'init-employee', name: '初始化内部员工', status: 'waiting', handle: cookEmployee },
    { id: 'init-partner-user', name: '初始化合作伙伴用户', status: 'waiting', handle: cookPartnerUsers },
    { id: 'init-device-series', name: '初始化设备系列模型', status: 'waiting', handle: cookDeviceSeries },
    { id: 'init-device-sellers', name: '初始化设备销售渠道', status: 'waiting', handle: cookDeviceSellers },
    { id: 'init-device-mfrs', name: '初始化设备生产商', status: 'waiting', handle: cookDeviceMfrs },
    { id: 'init-achievement-types', name: '初始化成就分类', status: 'waiting', handle: cookAchievementTypes },
    { id: 'init-achievements', name: '初始化成就', status: 'waiting', handle: cookAchievements },
    { id: 'init-preset-prompts', name: '初始化预设提示词', status: 'waiting', handle: cookPresetPrompts },
    {
      id: 'init-characters',
      name: '初始化角色',
      status: 'waiting',
      handle: async () => {
        await Promise.all([
          cookPeppaPig(),
          cookEinstein(),
          cookElsa(),
          cookJudyHopps(),
          cookStockExpert(),
          cookDingGuaGua(),
        ]);
      },
    },
    { id: 'init-chat-topics', name: '初始化聊天主题', status: 'waiting', handle: cookChatTopics },
    { id: 'init-figurine', name: '初始化小塑像', status: 'waiting', handle: cookFigurines },
    { id: 'init-figurineCard', name: '初始化F卡', status: 'waiting', handle: cookFigurineCards },
    { id: 'init-user-figurine-token', name: '初始化UFT', status: 'waiting', handle: cookUserFigurineTokens },
    {
      id: 'init-figurineCardGenRecord',
      name: '初始化F卡生成记录',
      status: 'waiting',
      handle: cookFigurineCardGenRecords,
    },
    { id: 'init-virtual-devices', name: '初始化虚拟设备', status: 'waiting', handle: cookVirtualDevices },
    { id: 'init-achievement-progress', name: '初始化成就进度', status: 'waiting', handle: cookAchievementProgress },
    { id: 'init-devices', name: '初始化物理设备', status: 'waiting', handle: cookDevices },
    { id: 'init-device-auth', name: '初始化设备绑定', status: 'waiting', handle: cookDeviceAuth },
    { id: 'init-device-logs', name: '初始化日志', status: 'waiting', handle: cookDeviceLogs },
    { id: 'init-miit-licenses', name: '初始化工信部入网许可', status: 'waiting', handle: cookMIITLicenses },
    { id: 'init-reports', name: '初始化报告', status: 'waiting', handle: cookReports },
    { id: 'init-plans', name: '初始化套餐', status: 'waiting', handle: cookPlans },
    { id: 'init-subscriptions', name: '初始化订阅记录', status: 'waiting', handle: cookSubscriptions },
    { id: 'init-orders', name: '初始化订单', status: 'waiting', handle: cookOrders },
    { id: 'init-payments', name: '初始化支付记录', status: 'waiting', handle: cookPayments },
    { id: 'init-products', name: '初始化产品', status: 'waiting', handle: cookProducts },
    { id: 'init-materials', name: '初始化物料', status: 'waiting', handle: cookMaterials },
    { id: 'init-resellers', name: '初始化经销商', status: 'waiting', handle: cookResellers },
    { id: 'init-leads', name: '初始化订阅邮箱', status: 'waiting', handle: cookLeads },
    { id: 'init-publish-message', name: '初始化通知', status: 'waiting', handle: cookPublishMessages },
    { id: 'init-project', name: '初始化项目', status: 'waiting', handle: cookProjects },
    {
      id: 'init-DiscountOrderTickets',
      name: '初始化赠送订单申请',
      status: 'waiting',
      handle: cookDiscountOrderTickets,
    },
    {
      id: 'init-feedbacks',
      name: '初始化反馈',
      status: 'waiting',
      handle: cookFeedbacks,
    },
    {
      id: 'init-campaigns',
      name: '初始化促销',
      status: 'waiting',
      handle: cookCampaigns,
    },
    { id: 'init-dgcs', name: '初始化设备礼品卡', status: 'waiting', handle: cookDeviceGiftCards },
    {
      id: 'init-hourly-character-aggregations-legacy',
      name: '初始化日活数据',
      status: 'waiting',
      handle: cookHourlyCharAggLegacy,
    },
    {
      id: 'init-hourly-character-aggregations',
      name: '初始化日活数据看板',
      status: 'waiting',
      handle: cookHourlyCharAgg,
    },
    {
      id: 'init-access-policy',
      name: '初始化访问策略',
      status: 'waiting',
      handle: cookAccessPolicy,
    },
    {
      id: 'init-device-log-backup',
      name: '初始化日志存档',
      status: 'waiting',
      handle: cookDeviceLogBackups,
    },
    {
      id: 'init-partner',
      name: '初始化合作伙伴',
      status: 'waiting',
      handle: cookPartner,
    },
    {
      id: 'init-resource-label',
      name: '初始化标签',
      status: 'waiting',
      handle: cookResourceLabel,
    },
    {
      id: 'init-resource',
      name: '初始化资源',
      status: 'waiting',
      handle: cookResource,
    },
    {
      id: 'init-resource-policy',
      name: '初始化资源访问策略',
      status: 'waiting',
      handle: cookResourcePolicy,
    },
    {
      id: 'init-digital-content-draft',
      name: '初始化数字内容评审',
      status: 'waiting',
      handle: cookDigitalContentDraft,
    },
    {
      id: 'init-portal-website-config',
      name: '初始化 Portal 设置',
      status: 'waiting',
      handle: cookPortalWebsiteConfig,
    },
    {
      id: 'init-push-projects',
      name: '初始化 PUSH 项目',
      status: 'waiting',
      handle: cookPushProjects,
    },
    {
      id: 'init-push-providers',
      name: '初始化 PUSH 提供商',
      status: 'waiting',
      handle: cookPushProviders,
    },
    {
      id: 'init-push-recipients',
      name: '初始化 PUSH 收件人',
      status: 'waiting',
      handle: cookRecipients,
    },
    {
      id: 'init-push-devices',
      name: '初始化 PUSH 用户设备',
      status: 'waiting',
      handle: cookPushDevices,
    },
    {
      id: 'init-push-sms-templates',
      name: '初始化 PUSH 短信模版',
      status: 'waiting',
      handle: cookSMSTemplates,
    },
    {
      id: 'init-push-sms-templates',
      name: '初始化 PUSH 短信签名',
      status: 'waiting',
      handle: cookSMSSignatures,
    },
    {
      id: 'init-push-messages',
      name: '初始化 PUSH 消息',
      status: 'waiting',
      handle: cookPushMessages,
    },
    {
      id: 'init-push-delivery-records',
      name: '初始化 PUSH 投递记录',
      status: 'waiting',
      handle: cookDeliveryRecords,
    },
  ],
  status: 'waiting',
};

const reducers = {
  mockStart(state: State) {
    state.steps = initState.steps;
    state.status = 'in-progress';
    state.currentStep = null;
  },
  mockSuccess(state: State) {
    state.status = 'successed';
    state.currentStep = null;
  },
  stepStart(state: State, step: Step) {
    state.currentStep = step;
    const index = state.steps.findIndex((item) => item.id === step.id);
    state.steps[index] = {
      ...step,
      status: 'in-progress',
      outPuts: ['开始执行...'],
    };
  },
  stepSuccess(state: State, step: Step) {
    const index = state.steps.findIndex((item) => item.id === step.id);
    state.steps[index] = {
      ...step,
      status: 'successed',
      outPuts: concat(state.steps[index].outPuts, '执行成功！'),
    };
  },
  stepFailed(state: State, payload: StepFailedPayload) {
    const { step, error } = payload;
    const index = state.steps.findIndex((item) => item.id === step.id);
    state.steps[index] = {
      ...step,
      status: 'failed',
      outPuts: concat(state.steps[index].outPuts, '执行失败！', error),
    };
    state.status = 'failed';
  },
};

const StepStatus = ({ step }: { step: Step }) => {
  let icon = <ClockCircleOutlined />;
  switch (step.status) {
    case 'in-progress':
      icon = <LoadingOutlined />;
      break;
    case 'successed':
      icon = <CheckOutlined />;
      break;
    case 'failed':
      icon = <WarningOutlined />;
      break;
    default:
      break;
  }
  return icon;
};

const MockPage: React.FC = () => {
  const [{ steps, status, currentStep }, dispatch] = useSlice(reducers, initState);
  const navigate = useNavigate();

  const handleMock = async () => {
    dispatch.mockStart();
    for (const step of steps) {
      dispatch.stepStart(step);
      try {
        await step.handle();
        dispatch.stepSuccess(step);
      } catch (error) {
        console.error(error);
        dispatch.stepFailed({ step, error: JSON.stringify(error) });
        message.error('生成数据失败！');
        return;
      }
    }
    dispatch.mockSuccess();
    Modal.confirm({
      title: '生成数据成功！',
      content: '数据已经重置，请重新登录',
      onOk: () => navigate('/login'),
    });
  };

  return (
    <Card
      title="生成模拟数据"
      extra={
        <Button type="primary" onClick={handleMock} loading={status === 'in-progress'}>
          {status === 'waiting' ? '立即生成' : status === 'in-progress' ? '正在生成' : '重新生成'}
        </Button>
      }
    >
      <Collapse
        items={steps.map((item) => ({
          key: item.id,
          label: item.name,
          children: <div>{item.outPuts?.map((output, index) => <p key={index}>{output}</p>)}</div>,
          collapsible: item.status === 'waiting' ? 'disabled' : 'header',
          extra: <StepStatus step={item} />,
        }))}
        activeKey={currentStep?.id}
      />
    </Card>
  );
};

export default MockPage;
