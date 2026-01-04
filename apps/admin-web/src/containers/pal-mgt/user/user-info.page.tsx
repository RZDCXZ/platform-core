import { UserOutlined } from "@ant-design/icons";
import { Avatar, Card, Descriptions } from "antd";
import dayjs from "dayjs";
import { useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { InfoDescriptions } from "src/components/info-descriptions";
import { DistrictLabel } from "src/features/district";
import { getPhoneNumber } from "src/features/phone/crud";

import { OutletContextData } from "./type";

const UserInfoPage: React.FC = () => {
  const { user, membership } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <InfoDescriptions>
          <Descriptions.Item label="头像">
            {user.avatar ? <Avatar size={64} src={user.avatar} /> : <Avatar size={64} icon={<UserOutlined />} />}
          </Descriptions.Item>
          <Descriptions.Item label="用户 ID">{user.id || "--"}</Descriptions.Item>
          <Descriptions.Item label="手机号">
            {getPhoneNumber({ dialingPrefix: user.dialingPrefix, phone: user.phone })}
          </Descriptions.Item>
          <Descriptions.Item label="邮箱">{user.email || "--"}</Descriptions.Item>
          <Descriptions.Item label="用户昵称">{user.nickname || "--"}</Descriptions.Item>
          <Descriptions.Item label="注册ip">{user.registerIp || "--"}</Descriptions.Item>
          <Descriptions.Item label="所在城市">
            <DistrictLabel value={user.registerRegion} />
          </Descriptions.Item>
          <Descriptions.Item label="最后登录ip">{user.lastLoginIp || "--"}</Descriptions.Item>
          <Descriptions.Item label="最后活跃时间">
            {user?.lastSeenAt ? dayjs(user.lastSeenAt).format("YYYY-MM-DD HH:mm:ss") : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="语言版本">{user.language || "--"}</Descriptions.Item>
          <Descriptions.Item label="用户来源">{user.scope || "--"}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
      <div style={{ marginTop: 24 }} />

      <Card title="会员信息">
        <InfoDescriptions>
          <Descriptions.Item label="状态">{membership.active ? "未过期" : "过期"}</Descriptions.Item>
          <Descriptions.Item label="有效期">
            {membership ? dayjs(membership.expireAt).format("YYYY-MM-DD HH:mm:ss") : "--"}
          </Descriptions.Item>
          <Descriptions.Item label="gtm标签">{membership?.gtmLabels?.join(";") || "--"}</Descriptions.Item>
          <Descriptions.Item label="积分余额">{membership.pointBalance}</Descriptions.Item>
          <Descriptions.Item label="Pal ID">{membership?.palId}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default UserInfoPage;
