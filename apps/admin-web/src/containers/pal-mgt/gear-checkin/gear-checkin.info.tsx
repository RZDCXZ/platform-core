import { Card, Descriptions } from "antd";
import { Link, useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { toGearCheckInRecordTypeText } from "src/features/gear-checkin";
import { ymdhms } from "src/lib/lang/time";

import { OutletContextData } from "./type";

const GearCheckInInfoPage: React.FC = () => {
  const { gearCheckInRecord } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="设备">
            {gearCheckInRecord.gearId ? gearCheckInRecord.gearId : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="用户">
            <Link to={`/pal/users/${gearCheckInRecord.userId}/info`}>{gearCheckInRecord.userId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="虚拟设备">
            <Link to={`/pal/virtual-devices/${gearCheckInRecord.virtualDeviceId}/info`}>
              {gearCheckInRecord.virtualDeviceId}
            </Link>
          </Descriptions.Item>
          <Descriptions.Item label="类型">{toGearCheckInRecordTypeText(gearCheckInRecord.type)}</Descriptions.Item>
          <Descriptions.Item label="打卡时间">
            {gearCheckInRecord.checkInAt ? ymdhms(gearCheckInRecord.checkInAt) : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="用户来源">
            {gearCheckInRecord.userScope ? gearCheckInRecord.userScope : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="打卡IP">
            {gearCheckInRecord.checkInIp ? gearCheckInRecord.checkInIp : "--"}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default GearCheckInInfoPage;
