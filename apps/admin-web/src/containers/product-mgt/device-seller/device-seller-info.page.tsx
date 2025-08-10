import { ProductOutlined } from '@ant-design/icons';
import { Card, Descriptions, Spin } from 'antd';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';

import DetailLayout, { OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { InfoDescriptions } from 'src/components/info-descriptions';
import { toLicenseTypeText, useDeviceSeller } from 'src/features/device-seller';
import { ymdhms } from 'src/lib/lang/time';

const DeviceSellerInfoPage = () => {
  const { id } = useParams();

  const [{ result: deviceSeller, fetched, error }] = useDeviceSeller(id);

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="销售渠道" />;
  }

  const operators: OperatorProps[] = [
    {
      url: `/product-mgt/settings/sellers/edit/${id}`,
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
          content: deviceSeller?.sellerName,
        }}
        time={{
          createAt: deviceSeller.createAt && ymdhms(deviceSeller.createAt),
          updateAt: deviceSeller.updateAt && ymdhms(deviceSeller.updateAt),
        }}
        operators={operators}
      />

      <div style={{ marginTop: 24 }} />

      <Card title="基本信息">
        <InfoDescriptions column={1}>
          <Descriptions.Item label="销售渠道 ID">{deviceSeller?.id}</Descriptions.Item>
          <Descriptions.Item label="销售渠道名">{deviceSeller?.sellerName}</Descriptions.Item>
          <Descriptions.Item label="销售渠道编号"> {deviceSeller?.sellerNo}</Descriptions.Item>
          <Descriptions.Item label="许可证类型">
            {toLicenseTypeText(deviceSeller?.licenseType)}
          </Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default DeviceSellerInfoPage;
