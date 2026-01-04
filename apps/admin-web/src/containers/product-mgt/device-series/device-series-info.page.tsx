import { ProductOutlined } from "@ant-design/icons";
import { Card, Descriptions, message, Spin } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import DetailLayout, { DeleteOperator, OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { InfoDescriptions } from "src/components/info-descriptions";
import { useDeviceSeries } from "src/features/device-series";
import { ymdhms } from "src/lib/lang/time";
import { pms } from "src/services";

const DeviceSeriesInfoPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [{ result: deviceSeries, fetched, error }] = useDeviceSeries(id);

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="系列/模型" />;
  }

  const handleDelete = (id: string) => {
    pms.deleteDeviceSeries({ searchCriteria: id }).then(() => {
      message.success("删除成功");
      navigate("/product-mgt/settings/series");
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/product-mgt/settings/series/edit/${id}`,
      label: "编辑",
      disabled: !Boolean(id),
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  return (
    <PageBox>
      <DetailLayout
        style={{ padding: "0 24px 24px 0" }}
        icon={<ProductOutlined />}
        title={{
          content: deviceSeries?.seriesName,
        }}
        time={{
          createAt: deviceSeries.createAt && ymdhms(deviceSeries.createAt),
          updateAt: deviceSeries.updateAt && ymdhms(deviceSeries.updateAt),
        }}
        operators={operators}
      />

      <div style={{ marginTop: 24 }} />

      <Card title="基本信息">
        <InfoDescriptions column={1}>
          <Descriptions.Item label="系列/模型 ID">{deviceSeries?.id}</Descriptions.Item>
          <Descriptions.Item label="系列/模型名称">{deviceSeries?.seriesName}</Descriptions.Item>
          <Descriptions.Item label="系列/模型编号"> {deviceSeries?.seriesNo}</Descriptions.Item>
          <Descriptions.Item label="商业单位"> {deviceSeries?.bu}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default DeviceSeriesInfoPage;
