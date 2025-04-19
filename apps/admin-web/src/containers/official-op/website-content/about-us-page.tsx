import { Card, Menu, message, Spin } from 'antd';
import React from 'react';

import ErrorBoundary from 'src/components/error-boundary';
import { ContentLanguage, useAboutUsContentList, WebsiteContentApiErrorMap } from 'src/features/website-content';
import { useApi } from 'src/lib/react-api';
import { ApiError, passPalApiErrors, pms } from 'src/services';

import { AboutUsImageItem } from './about-us/image-item';
import { AboutUsContext } from './context';
import { ContentContainer, PageContainer } from './style';

enum AboutUsPageKey {
  Image = 'image',
}

const items = [
  {
    key: AboutUsPageKey.Image,
    label: '配图',
  },
];

export function AboutUsPage() {
  const [{ result: contents, fetched, error, request }, list] = useAboutUsContentList();
  const [selectedlang, setSelectedlang] = React.useState<ContentLanguage>(ContentLanguage.ZH);

  const onSuccess = () => {
    message.success('保存成功');
    list(request);
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, WebsiteContentApiErrorMap);
    message.error(ne.message as string);
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_, upsertAboutUsContent] = useApi(pms.upsertAboutUsContent, { onSuccess, onFailure });

  // 请求未结束
  if (!fetched) return <Spin />;
  // 请求结束但没有数据
  if (error) {
    return <ErrorBoundary error={error} resourceName="官网内容-关于我们" />;
  }

  return (
    <PageContainer>
      <Menu
        style={{ width: 160, marginRight: 24, padding: '24px 0' }}
        defaultSelectedKeys={[AboutUsPageKey.Image]}
        mode="inline"
        items={items}
      />

      <AboutUsContext.Provider value={{ contents, upsertAboutUsContent, selectedlang, setSelectedlang }}>
        <Card style={{ flexGrow: 1 }}>
          <ContentContainer>
            <AboutUsImageItem />
          </ContentContainer>
        </Card>
      </AboutUsContext.Provider>
    </PageContainer>
  );
}
