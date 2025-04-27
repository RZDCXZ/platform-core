import { Card, Menu, message, Spin } from 'antd';
import React from 'react';

import ErrorBoundary from 'src/components/error-boundary';
import { ContentLanguage, useShopList, WebsiteContentApiErrorMap } from 'src/features/website-content';
import { useApi } from 'src/lib/react-api';
import { ApiError, passPalApiErrors, pms } from 'src/services';

import { ShopContext } from './context';
import { ShopItem } from './shop/shop-item';
import { ContentContainer, PageContainer } from './style';

enum ShopPageKey {
  Shop = 'shop',
}

const items = [
  {
    key: ShopPageKey.Shop,
    label: 'shop链接',
  },
];

export default function ShopPage() {
  const [{ result: contents, fetched, error, request }, list] = useShopList();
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
  const [_, upsertShop] = useApi(pms.upsertShop, { onSuccess, onFailure });
  // 请求未结束
  if (!fetched) return <Spin />;
  // 请求结束但没有数据
  if (error) {
    return <ErrorBoundary error={error} resourceName="官网内容-shop链接" />;
  }

  return (
    <PageContainer>
      <Menu
        style={{ width: 160, marginRight: 24, padding: '24px 0' }}
        defaultSelectedKeys={[ShopPageKey.Shop]}
        mode="inline"
        items={items}
      />

      <ShopContext.Provider value={{ contents, upsertShop, selectedlang, setSelectedlang }}>
        <Card style={{ flexGrow: 1 }}>
          <ContentContainer>
            <ShopItem />
          </ContentContainer>
        </Card>
      </ShopContext.Provider>
    </PageContainer>
  );
}
