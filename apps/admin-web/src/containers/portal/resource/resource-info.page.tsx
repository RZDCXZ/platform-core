import { Card, Descriptions, Flex } from 'antd';
import { useOutletContext } from 'react-router-dom';

import { AssetDisplay } from 'src/components/uploader';

import { OutletContextData } from './type';

function ResourceInfoPage() {
  const { resource } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Flex justify="space-between" gap={48}>
          <Descriptions
            style={{
              flexGrow: 1,
            }}
            column={3}
            items={[
              {
                key: 'partner',
                label: '合作伙伴',
                children: resource?.partner?.name || '--',
                span: 3,
              },
              {
                key: 'key',
                label: '资源 KEY',
                children: resource?.key || '--',
                span: 3,
              },
              {
                key: 'id',
                label: '资源 ID',
                children: resource?.id || '--',
                span: 3,
              },
              {
                key: '1',
                label: '内容',
                children: resource?.url ? (
                  <AssetDisplay file={{ type: resource?.contentType, url: resource?.url }} preview={true} />
                ) : (
                  <>--</>
                ),
                span: 3,
              },
              {
                key: '2',
                label: '标签',
                children: resource?.labels.length ? resource?.labels.map((v) => v.name).join('; ') : '--',
                span: 3,
              },
              {
                key: '3',
                label: '文件类型',
                children: resource?.contentType || '--',
                span: 3,
              },
            ]}
          />
        </Flex>
      </Card>
    </>
  );
}

export default ResourceInfoPage;
