import { Card, Menu, message, Spin } from 'antd';
import React from 'react';

import ErrorBoundary from 'src/components/error-boundary';
import { ContentLanguage, useApplicationContentList, WebsiteContentApiErrorMap } from 'src/features/website-content';
import { useApi } from 'src/lib/react-api';
import { ApiError, passPalApiErrors, pms } from 'src/services';

import { ApplicationDownloadItem } from './application/download-item';
import { ApplicationImageItem } from './application/image-item';
import { ApplicationMaterialItem } from './application/material-item';
import { ApplicationQrItem } from './application/qr-item';
import { ApplicationContext } from './context';
import { ContentContainer, PageContainer } from './style';

enum ApplicationPageKey {
  QR = 'qr',
  DOWNLOAD = 'download',
  MATERIAL = 'material',
  IMAGE = 'image',
}

const items = [
  {
    key: ApplicationPageKey.QR,
    label: '扫描二维码',
  },
  {
    key: ApplicationPageKey.DOWNLOAD,
    label: '下载地址',
  },
  {
    key: ApplicationPageKey.MATERIAL,
    label: 'app图片素材',
  },
  {
    key: ApplicationPageKey.IMAGE,
    label: '配图',
  },
];

export function ApplicationPage() {
  const [{ result: contents, fetched, error, request }, list] = useApplicationContentList();
  const [selectedlang, setSelectedlang] = React.useState<ContentLanguage>(ContentLanguage.ZH);

  const [selectedKey, setSelectedKey] = React.useState<string>(ApplicationPageKey.QR);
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
  const [_, upsertApplicationContent] = useApi(pms.upsertApplicationContent, { onSuccess, onFailure });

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

      <ApplicationContext.Provider value={{ contents, upsertApplicationContent, selectedlang, setSelectedlang }}>
        <Card style={{ flexGrow: 1 }}>
          <ContentContainer>
            {selectedKey === ApplicationPageKey.QR && <ApplicationQrItem />}
            {selectedKey === ApplicationPageKey.DOWNLOAD && <ApplicationDownloadItem />}
            {selectedKey === ApplicationPageKey.MATERIAL && <ApplicationMaterialItem />}
            {selectedKey === ApplicationPageKey.IMAGE && <ApplicationImageItem />}
          </ContentContainer>
        </Card>
      </ApplicationContext.Provider>
    </PageContainer>
  );
}
