import { Card, Menu, message, Spin } from 'antd';
import React from 'react';

import ErrorBoundary from 'src/components/error-boundary';
import { ContentLanguage, useProductDetailContentList, WebsiteContentApiErrorMap } from 'src/features/website-content';
import { useApi } from 'src/lib/react-api';
import { ApiError, passPalApiErrors, pms } from 'src/services';

import { ProductContext } from './context';
import { ProductHeroItem } from './product/hero-item';
import { ContentContainer, PageContainer } from './style';

enum ProductPageKey {
  HERO = 'hero',
}

const items = [
  {
    key: ProductPageKey.HERO,
    label: '弹窗播放视频',
  },
];

export function ProductPage() {
  const [{ result: contents, fetched, error, request }, list] = useProductDetailContentList();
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
  const [_, upsertProductDetailContent] = useApi(pms.upsertProductDetailContent, { onSuccess, onFailure });

  // 请求未结束
  if (!fetched) return <Spin />;
  // 请求结束但没有数据
  if (error) {
    return <ErrorBoundary error={error} resourceName="官网内容-首产品详情页" />;
  }

  return (
    <PageContainer>
      <Menu
        style={{ width: 160, marginRight: 24, padding: '24px 0' }}
        defaultSelectedKeys={[ProductPageKey.HERO]}
        mode="inline"
        items={items}
      />

      <ProductContext.Provider value={{ contents, upsertProductDetailContent, selectedlang, setSelectedlang }}>
        <Card style={{ flexGrow: 1 }}>
          <ContentContainer>
            <ProductHeroItem />
          </ContentContainer>
        </Card>
      </ProductContext.Provider>
    </PageContainer>
  );
}
