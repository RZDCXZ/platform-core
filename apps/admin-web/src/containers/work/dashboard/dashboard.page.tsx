import { Col, Row } from "antd";
import React, { useState } from "react";
import styled from "styled-components";

import { Page } from "src/components/page";

import { DashboardDatepicker } from "./dashboard-datepicker";
import DeviceUsagePage from "./device-usage.card";
import { HotTopicsCard } from "./hot-topics.card";
import RankChartPage from "./rank-chart";
import RankListPage from "./rank-list";
import ToysContentPage from "./toys-content.card";
import TotalToysPage from "./toys-total.card";
import UsageToysPage from "./toys-usage.card";
import { TypeRatioCard } from "./type-ratio.card";

const DashboardPage: React.FC = () => {
  const [rankDateInterval, setRankDateInterval] = useState<string[]>([]);
  function sendRankChartDate(interval: string[]): void {
    setRankDateInterval(interval);
  }
  return (
    <Page>
      <TotalContent>
        <Row justify="space-between" gutter={24}>
          <Col span={6}>
            <TotalToysPage />
          </Col>
          <Col span={6}>
            <UsageToysPage />
          </Col>
          <Col span={6}>
            <ToysContentPage />
          </Col>
          <Col span={6}>
            <DeviceUsagePage />
          </Col>
        </Row>
      </TotalContent>
      <RankContent>
        <div className="menubar">
          <div className="title">对话量统计</div>
          <DashboardDatepicker sendRankChartDate={sendRankChartDate} />
        </div>
        <div className="content">
          <div className="chart">
            <RankChartPage interval={rankDateInterval} />
          </div>
          <div className="list">
            <RankListPage />
          </div>
        </div>
      </RankContent>
      <BottomContent>
        <Row justify="space-between" gutter={24}>
          <Col span={12}>
            <HotTopicsCard />
          </Col>
          <Col span={12}>
            <TypeRatioCard />
          </Col>
        </Row>
      </BottomContent>
    </Page>
  );
};

const TotalContent = styled.div``;

const RankContent = styled.div`
  margin-top: 24px;
  height: 400px;
  background-color: white;

  .menubar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px #eee solid;
    .title {
      margin-top: 16px;
      margin-left: 24px;
      margin-bottom: 16px;
      font-size: 16px;
      font-weight: 600;
    }
  }

  .content {
    margin-top: 10px;
    width: 100%;
    height: 100%;
    display: flex;

    .chart {
      width: 65%;
      margin: 10px 24px 36px;
    }

    .list {
      flex: 1;
      margin: 10px;
    }
  }
`;

const BottomContent = styled.div`
  margin: 24px 0;
`;

export default DashboardPage;
