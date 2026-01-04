import { StockTxn, StockTxnMethod } from "@haivivi/pms-sdk-ts";
import { Button, Descriptions, Drawer, Flex } from "antd";

import { InfoDescriptions } from "src/components/info-descriptions";
import { useUser } from "src/features/admin-user";
import { toStockTxnMethodText } from "src/features/reseller";
import { ymdhms } from "src/lib/lang/time";

type StockDrawerProps = {
  onClose?: () => void;
  detail?: StockTxn;
};

const StockDrawer: React.FC<StockDrawerProps> = (props: StockDrawerProps) => {
  const { onClose: handleClose, detail } = props;
  const [{ result: user }] = useUser(detail.uid);

  return (
    <Drawer
      open
      title="最近出库信息"
      width={500}
      onClose={handleClose}
      closeIcon={false}
      footer={
        <Flex justify="end">
          <Button type="primary" onClick={handleClose}>
            确 定
          </Button>
        </Flex>
      }
    >
      <InfoDescriptions
        labelStyle={{ width: 120, display: "flex", justifyContent: "end" }}
        column={1}
        style={{ marginLeft: 36 }}
      >
        <Descriptions.Item label="出入库记录id">{detail.id}</Descriptions.Item>
        <Descriptions.Item label="创建时间">{detail.createAt ? ymdhms(detail.createAt) : "--"}</Descriptions.Item>
        <Descriptions.Item label="完成时间">{detail.completeAt ? ymdhms(detail.completeAt) : "--"}</Descriptions.Item>
        <Descriptions.Item label="操作员">{user?.username || user?.nickname}</Descriptions.Item>
        <Descriptions.Item label="操作ip地址">{detail.operateIp}</Descriptions.Item>
        <Descriptions.Item label="操作方法">
          {toStockTxnMethodText(detail.method)}&nbsp;&nbsp;&nbsp;&nbsp;
          {detail.method === StockTxnMethod.BATCH && detail.fileRequest && (
            <Button style={{ padding: 0, marginTop: -1 }} type="link" target="_blank" href={detail.fileRequest?.url}>
              下载表格
            </Button>
          )}
        </Descriptions.Item>
        <Descriptions.Item label="备注">{detail.notes ?? "--"}</Descriptions.Item>
      </InfoDescriptions>
    </Drawer>
  );
};

export default StockDrawer;
