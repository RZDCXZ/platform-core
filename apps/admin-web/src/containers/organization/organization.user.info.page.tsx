import { UserOutlined } from "@ant-design/icons";
import { User } from "@haivivi/auth-sdk-ts";
import { Avatar, Card, Descriptions } from "antd";
import React from "react";
import { useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { InfoDescriptions } from "src/components/info-descriptions";
import { getPhoneNumber } from "src/features/phone";

interface OutletContextData {
  user: User;
}

const OrganizationUserInfoPage: React.FC = () => {
  const { user } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <InfoDescriptions>
          <Descriptions.Item label="头像">
            {user.avatar ? <Avatar size={64} src={user.avatar} /> : <Avatar size={64} icon={<UserOutlined />} />}
          </Descriptions.Item>
          <Descriptions.Item label="用户名">{user.username ?? "--"}</Descriptions.Item>
          <Descriptions.Item label="手机号">
            {getPhoneNumber({ dialingPrefix: user.dialingPrefix, phone: user.phone })}
          </Descriptions.Item>
          <Descriptions.Item label="邮箱">{user.email ?? "--"}</Descriptions.Item>
          <Descriptions.Item label="分组">{user.ns ?? "--"}</Descriptions.Item>
          <Descriptions.Item label="角色">{user.roles.length === 0 ? "--" : user.roles.join(" ; ")}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default OrganizationUserInfoPage;
