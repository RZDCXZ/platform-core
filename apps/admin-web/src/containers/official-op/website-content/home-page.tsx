import { UpsertPrivacyPolicyContentRequest, UpsertUserAgreementContentRequest } from '@haivivi/pms-sdk-ts';
import { Card, Menu, message, Spin } from 'antd';
import React from 'react';

import ErrorBoundary from 'src/components/error-boundary';
import {
  ContentLanguage,
  useHomeContentList,
  usePrivacyPolicyContentList,
  useUserAgreementContentList,
  WebsiteContentApiErrorMap,
} from 'src/features/website-content';
import { useApi } from 'src/lib/react-api';
import { ApiError, passPalApiErrors, pms } from 'src/services';

import { HomeContext } from './context';
import { HomeAppItem } from './home/app-item';
import { HomeCommentsItem } from './home/comments-item';
import { DocItem } from './home/doc-item';
import { HomeFeatureItem } from './home/feature-item';
import { HomeHeroItem } from './home/hero-item';
import { ContentContainer, PageContainer } from './style';

enum HomePageKey {
  HERO = 'hero',
  FEATURE = 'feature',
  APP = 'app',
  COMMENTS = 'comments',
  DOC = 'doc',
}

const items = [
  {
    key: HomePageKey.HERO,
    label: '弹窗播放视频',
  },
  {
    key: HomePageKey.FEATURE,
    label: '使用场景素材',
  },
  {
    key: HomePageKey.APP,
    label: 'app图片素材',
  },
  {
    key: HomePageKey.COMMENTS,
    label: '用户评价',
  },
  {
    key: HomePageKey.DOC,
    label: '协议设置',
  },
];

export function HomePage() {
  const [{ result: contents, fetched, error, request }, list] = useHomeContentList();
  const [{ result: policyResult, fetched: policyFetched, request: policyRequest }, policyList] =
    usePrivacyPolicyContentList();
  const [{ result: agreementResult, fetched: agreementFetched, request: agreementRequest }, agreementList] =
    useUserAgreementContentList();

  const agreementsFetched = policyFetched && agreementFetched;
  const agreements = Object.assign({}, agreementsFetched && { policy: policyResult, agreement: agreementResult });

  const [selectedlang, setSelectedlang] = React.useState<ContentLanguage>(ContentLanguage.ZH);

  const [selectedKey, setSelectedKey] = React.useState<string>(HomePageKey.HERO);
  const onClick = (e) => {
    setSelectedKey(e.key);
  };

  const onSuccess = () => {
    message.success('保存成功');
    list(request);
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, WebsiteContentApiErrorMap);
    message.error(ne.message as string);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_, upsertHomeContent] = useApi(pms.upsertHomeContent, { onSuccess, onFailure });
  const [, upsertPrivacyPolicyContent] = useApi(pms.upsertPrivacyPolicyContent);
  const [, upsertUserAgreementContent] = useApi(pms.upsertUserAgreementContent);

  const refreshAgreementContentList = () => {
    policyList(policyRequest);
    agreementList(agreementRequest);
  };

  const upsertAgreementContent = (
    privacyPolicyParams: UpsertPrivacyPolicyContentRequest,
    userAgreementContentParams: UpsertUserAgreementContentRequest
  ) => {
    Promise.all([
      upsertPrivacyPolicyContent(privacyPolicyParams),
      upsertUserAgreementContent(userAgreementContentParams),
    ])
      .then(() => {
        message.success('保存成功');
        refreshAgreementContentList();
      })
      .catch((error) => {
        const { response } = error;
        const err: ApiError = response?.data || error;
        const ne = passPalApiErrors(err, WebsiteContentApiErrorMap);
        message.error(ne.message as string);
      });
  };

  // 请求未结束
  if (!fetched || !agreementsFetched) return <Spin />;
  // 请求结束但没有数据
  if (error) {
    return <ErrorBoundary error={error} resourceName="官网内容-首页" />;
  }

  return (
    <PageContainer>
      <Menu
        onClick={onClick}
        style={{ width: 160, marginRight: 24, padding: '24px 0', borderRadius: 8 }}
        defaultSelectedKeys={[selectedKey]}
        mode="inline"
        items={items}
      />

      <HomeContext.Provider
        value={{ contents, agreements, upsertAgreementContent, upsertHomeContent, selectedlang, setSelectedlang }}
      >
        <Card style={{ flexGrow: 1 }}>
          <ContentContainer>
            {selectedKey === HomePageKey.HERO && <HomeHeroItem />}
            {selectedKey === HomePageKey.FEATURE && <HomeFeatureItem />}
            {selectedKey === HomePageKey.APP && <HomeAppItem />}
            {selectedKey === HomePageKey.COMMENTS && <HomeCommentsItem />}
            {selectedKey === HomePageKey.DOC && <DocItem />}
          </ContentContainer>
        </Card>
      </HomeContext.Provider>
    </PageContainer>
  );
}
