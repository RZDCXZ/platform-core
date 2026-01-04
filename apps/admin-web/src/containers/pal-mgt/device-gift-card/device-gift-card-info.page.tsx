import { Card, Descriptions, Divider, Space } from "antd";
import { isEmpty } from "lodash";
import { NavLink, useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { InfoDescriptions } from "src/components/info-descriptions";
import { PAL_BU } from "src/config";
import { ymdhms } from "src/lib/lang/time";

import { OutletContextData } from "./type";

const DeviceGiftCardInfoPage: React.FC = () => {
  const { deviceGiftCard } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card>
        <InfoDescriptions column={1}>
          {deviceGiftCard && (
            <>
              <Descriptions.Item label="促销名">{deviceGiftCard.campaign?.name}</Descriptions.Item>
              <Descriptions.Item label="促销 ID">
                <NavLink to={`/pal/gtm/campaigns/${deviceGiftCard.campaign?.id}/info`}>
                  {deviceGiftCard.campaign?.id.slice(-6)}
                </NavLink>
              </Descriptions.Item>
              <Descriptions.Item label="兑换截止日期">{ymdhms(deviceGiftCard.expireAt)}</Descriptions.Item>
              <Descriptions.Item label="标签">
                {!isEmpty(deviceGiftCard.tags) ? deviceGiftCard.tags?.join(";") : "--"}
              </Descriptions.Item>
              <Descriptions.Item label="使用时间">{ymdhms(deviceGiftCard.useAt) || "--"}</Descriptions.Item>
              <Descriptions.Item label="使用者 ID">
                {deviceGiftCard.uid ? (
                  <NavLink to={`/pal/users/${deviceGiftCard.uid}/info`}>{deviceGiftCard.uid?.slice(-6)}</NavLink>
                ) : (
                  "--"
                )}
              </Descriptions.Item>
              <Descriptions.Item label="使用设备 SN">
                {deviceGiftCard.sn ? (
                  <NavLink to={`/product-mgt/devices/devices-list?bu=${PAL_BU}&sn=${deviceGiftCard.sn}`}>
                    {deviceGiftCard.sn?.slice(-6)}
                  </NavLink>
                ) : (
                  "--"
                )}
              </Descriptions.Item>
              <Descriptions.Item label="使用虚拟设备 ID">
                {deviceGiftCard.virtualDevice ? (
                  <NavLink to={`/pal/virtual-devices/${deviceGiftCard.virtualDevice.id}/info`}>
                    {deviceGiftCard.virtualDevice.id.slice(-6)}
                  </NavLink>
                ) : (
                  "--"
                )}
              </Descriptions.Item>
              <Descriptions.Item label="订单 ID">
                {deviceGiftCard.orders ? (
                  <Space style={{ flexWrap: "wrap" }} split={<Divider type="vertical" />}>
                    {deviceGiftCard.orders.map((order) => (
                      <NavLink to={`/pal/membership/orders/${order.id}/info`}>{order.id.slice(-6)}</NavLink>
                    ))}
                  </Space>
                ) : (
                  "--"
                )}
              </Descriptions.Item>
            </>
          )}
        </InfoDescriptions>
      </Card>

      <div style={{ marginTop: 12 }} />
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default DeviceGiftCardInfoPage;
