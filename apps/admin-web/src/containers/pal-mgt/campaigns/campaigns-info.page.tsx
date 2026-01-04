import { Card, Descriptions } from "antd";
import { NavLink, useOutletContext } from "react-router-dom";
import styled from "styled-components";

import { InfoDescriptions } from "src/components/info-descriptions";
import { ymdhms } from "src/lib/lang/time";

import { OutletContextData } from "./type";

const CampaignInfoPage: React.FC = () => {
  const { campaign } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card>
        <InfoDescriptions column={1}>
          {campaign && (
            <>
              <Descriptions.Item label="促销名">{campaign.name}</Descriptions.Item>
              <Descriptions.Item label="gtm 标记">{campaign.gtmLabels?.join(";")}</Descriptions.Item>
              <Descriptions.Item label="套餐">
                <NavLink to={`/pal/setting/plans/${campaign.freePlan.id}`}>{campaign.freePlan.id.slice(0, 6)}</NavLink>
              </Descriptions.Item>
              <Descriptions.Item label="数量">{campaign.freePlan.quantity}</Descriptions.Item>
              <Descriptions.Item label="兑换截止日期">{ymdhms(campaign.expireAt)}</Descriptions.Item>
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

export default CampaignInfoPage;
