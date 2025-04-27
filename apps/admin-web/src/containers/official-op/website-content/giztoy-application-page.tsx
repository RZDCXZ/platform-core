import { Card, Menu, message, Spin } from 'antd';
import React from 'react';

import ErrorBoundary from 'src/components/error-boundary';
import {
  ContentLanguage,
  useGiztoyApplicationContentList,
  WebsiteContentApiErrorMap,
} from 'src/features/website-content';
import { useApi } from 'src/lib/react-api';
import { ApiError, passPalApiErrors, pms } from 'src/services';

import { ApplicationDownloadItem } from './application/download-item';
import { ApplicationQrItem } from './application/qr-item';
import { ApplicationSloganItem } from './application/slogan-item';
import { ApplicationContext } from './context';
import { ContentContainer, PageContainer } from './style';

enum GiztoyApplicationPageKey {
  QR = 'qr',
  DOWNLOAD = 'download',
  SLOGAN = 'slogan',
}

const items = [
  {
    key: GiztoyApplicationPageKey.QR,
    label: '扫描二维码',
  },
  {
    key: GiztoyApplicationPageKey.DOWNLOAD,
    label: '下载地址',
  },
  {
    key: GiztoyApplicationPageKey.SLOGAN,
    label: 'Slogan',
  },
];

export function GiztoyApplicationPage() {
  const [{ result: contents, fetched, error, request }, list] = useGiztoyApplicationContentList();
  const [selectedlang, setSelectedlang] = React.useState<ContentLanguage>(ContentLanguage.ZH);

  const [selectedKey, setSelectedKey] = React.useState<string>(GiztoyApplicationPageKey.QR);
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
  const [_, upsertGiztoyApplicationContent] = useApi(pms.upsertGiztoyApplicationContent, { onSuccess, onFailure });

  // 请求未结束
  if (!fetched) return <Spin />;
  // 请求结束但没有数据
  if (error) {
    return <ErrorBoundary error={error} resourceName="官网内容-应用下载" />;
  }

  return (
    <PageContainer>
      <Menu
        onClick={onClick}
        style={{ width: 160, marginRight: 24, padding: '24px 0' }}
        defaultSelectedKeys={[selectedKey]}
        mode="inline"
        items={items}
      />

      <ApplicationContext.Provider
        value={{ contents, upsertApplicationContent: upsertGiztoyApplicationContent, selectedlang, setSelectedlang }}
      >
        <Card style={{ flexGrow: 1 }}>
          <ContentContainer>
            {selectedKey === GiztoyApplicationPageKey.QR && <ApplicationQrItem />}
            {selectedKey === GiztoyApplicationPageKey.DOWNLOAD && <ApplicationDownloadItem />}
            {selectedKey === GiztoyApplicationPageKey.SLOGAN && <ApplicationSloganItem />}
          </ContentContainer>
        </Card>
      </ApplicationContext.Provider>
    </PageContainer>
  );
}
