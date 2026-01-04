import { StockTxn } from "@haivivi/pms-sdk-ts";
import { Button, Descriptions, Drawer, Flex, Space } from "antd";
import { sortBy } from "lodash";

import { toStockTxnExceptionText } from "src/features/stock-txn";
import { safeJSONParse } from "src/lib/lang/string";

export interface StockTxnExceptionsDrawerProps {
  stockTxn: StockTxn;
  onClose: () => void;
}

const StockTxnExceptionsorDrawer: React.FC<StockTxnExceptionsDrawerProps> = ({ stockTxn, onClose: handleClose }) => {
  return (
    <Drawer
      open
      title="错误信息"
      width={500}
      onClose={handleClose}
      footer={
        <Flex gap={5} justify="flex-end">
          <Button onClick={() => handleClose()}>取消</Button>
        </Flex>
      }
    >
      <Space direction="vertical">
        {sortBy(stockTxn.exceptions, ["rowNumber"]).map((excep, index) => (
          <Descriptions key={index} title={`${toStockTxnExceptionText(excep.code)}`} column={1} size="small">
            {excep.rowNumber && <Descriptions.Item label="报错行">{excep.rowNumber}</Descriptions.Item>}
            {excep.rowData && (
              <Descriptions.Item label="数据">
                <pre style={{ whiteSpace: "pre-wrap" }}>
                  {JSON.stringify(safeJSONParse(excep.rowData) || excep.rowData, null, 2)}
                </pre>
              </Descriptions.Item>
            )}
            {excep.message && (
              <Descriptions.Item label="错误描述">
                <pre style={{ whiteSpace: "pre-wrap" }}>
                  {JSON.stringify(safeJSONParse(excep.message) || excep.message, null, 2)}
                </pre>
              </Descriptions.Item>
            )}
          </Descriptions>
        ))}
      </Space>
    </Drawer>
  );
};

export default StockTxnExceptionsorDrawer;
