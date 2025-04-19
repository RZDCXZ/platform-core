import { ProductOutlined } from '@ant-design/icons';
import { Card, Descriptions, Spin } from 'antd';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';

import DetailLayout, { OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { InfoDescriptions } from 'src/components/info-descriptions';
import { useDeviceMfr } from 'src/features/device-mfr';
import { ymdhms } from 'src/lib/lang/time';

const DeviceMfrInfoPage = () => {
  const { id } = useParams();

  const [{ result: deviceMfr, fetched, error }] = useDeviceMfr(id);

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="制造商" />;
  }

  const operators: OperatorProps[] = [
    {
      url: `/product-mgt/settings/manufacturers/edit/${id}`,
      label: '编辑',
      disabled: !Boolean(id),
    },
  ];

  return (
    <PageBox>
      <DetailLayout
        style={{ padding: '0 24px 24px 0' }}
        icon={<ProductOutlined />}
        title={{
          content: deviceMfr?.mfrName,
        }}
        time={{
          createAt: deviceMfr.createAt && ymdhms(deviceMfr.createAt),
          updateAt: deviceMfr.updateAt && ymdhms(deviceMfr.updateAt),
        }}
        operators={operators}
      />

      <div style={{ marginTop: 24 }} />

      <Card title="基本信息">
        <InfoDescriptions column={1}>
          <Descriptions.Item label="制造商 ID">{deviceMfr?.id}</Descriptions.Item>
          <Descriptions.Item label="制造商名">{deviceMfr?.mfrName}</Descriptions.Item>
          <Descriptions.Item label="制造商编号"> {deviceMfr?.mfrNo}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default DeviceMfrInfoPage;
