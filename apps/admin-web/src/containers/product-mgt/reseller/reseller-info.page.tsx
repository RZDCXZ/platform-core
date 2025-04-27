import { Reseller, StockTxnMethod } from '@haivivi/pms-sdk-ts';
import { Button, Card, Descriptions } from 'antd';
import { get } from 'lodash';
import { useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { InfoDescriptions } from 'src/components/info-descriptions';
import { ymdhms } from 'src/lib/lang/time';

interface OutletContextData {
  reseller: Reseller;
}

const ResellerInfoPage: React.FC = () => {
  const { reseller } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <InfoDescriptions column={1}>
          <Descriptions.Item label="经销商id">{get(reseller, 'id', '--')}</Descriptions.Item>
          <Descriptions.Item label="描述">{get(reseller, 'description', '--')}</Descriptions.Item>
          <Descriptions.Item label="商业单位">{get(reseller, 'bu', '--')}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
      <div style={{ marginTop: 12 }} />
      <Card title="出库情况">
        <InfoDescriptions>
          <Descriptions.Item label="最近出库数量">{get(reseller, 'lastOutboundQty', '--')}</Descriptions.Item>
          <Descriptions.Item label="最近出库时间">
            {reseller.lastOutboundAt ? ymdhms(reseller.lastOutboundAt) : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="最近出库记录">
            {reseller.lastOutboundTxn?.method &&
            reseller.lastOutboundTxn.method === StockTxnMethod.BATCH &&
            reseller.lastOutboundTxn.fileRequest ? (
              <Button
                style={{ padding: 0, marginTop: -1 }}
                type="link"
                target="_blank"
                href={reseller.lastOutboundTxn.fileRequest?.url}
              >
                下载表格
              </Button>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="总出库数量">{get(reseller, 'totalOutboundQty', '--')}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
      <div style={{ marginTop: 12 }} />
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default ResellerInfoPage;
