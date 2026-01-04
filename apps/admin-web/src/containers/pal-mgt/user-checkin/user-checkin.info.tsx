import { Card, Descriptions } from "antd";
import { Link, useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { toUserCheckInRecordTypeText } from "src/features/user-checkin";
import { ymdhms } from "src/lib/lang/time";

import { OutletContextData } from "./type";

const UserCheckInInfoPage: React.FC = () => {
  const { userCheckInRecord } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="用户">
            <Link to={`/pal/users/${userCheckInRecord.userId}/info`}>{userCheckInRecord.userId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="类型">{toUserCheckInRecordTypeText(userCheckInRecord.type)}</Descriptions.Item>
          <Descriptions.Item label="打卡时间">
            {userCheckInRecord.checkInAt ? ymdhms(userCheckInRecord.checkInAt) : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="用户来源">
            {userCheckInRecord.userScope ? userCheckInRecord.userScope : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="客户端">
            {userCheckInRecord.userAgent ? userCheckInRecord.userAgent : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="打卡IP">
            {userCheckInRecord.checkInIp ? userCheckInRecord.checkInIp : "--"}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default UserCheckInInfoPage;
