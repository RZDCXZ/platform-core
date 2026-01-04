import { Button, Drawer, Flex, Form, Input, message, Space } from "antd";
import { useMemo } from "react";

import { ResellerSelect } from "src/features/reseller/form";
import { StockTypeSelect } from "src/features/stock";
import { useApi } from "src/lib/react-api";
import { ApiError, pms } from "src/services";

import { StockOpenDrawerParams } from "./type";

type DrawerProps = {
  deviceId?: string;
  actionType: StockOpenDrawerParams["type"];
  onClose?: () => void;
  onSubmit?: () => void;
};

const StockEditDrawer: React.FC<DrawerProps> = (props) => {
  const { onClose, onSubmit, deviceId, actionType } = props;
  const [form] = Form.useForm();

  const onSuccessOut = () => {
    message.success("出库操作成功");
    onSubmit?.();
  };

  const onSuccessIn = () => {
    message.success("入库操作成功");
    onSubmit?.();
  };

  const onFailure = (err: ApiError) => {
    message.error(err.message);
  };

  const [outboundDeviceState, outboundDevice] = useApi(pms.outboundDevice, { onSuccess: onSuccessOut, onFailure });
  const [inboundDeviceState, inboundDevice] = useApi(pms.inboundDevice, { onSuccess: onSuccessIn, onFailure });

  const loading = useMemo(() => {
    if (actionType === "in") {
      return inboundDeviceState.loading;
    }
    if (actionType === "out") {
      return outboundDeviceState.loading;
    }
    return false;
  }, [actionType, inboundDeviceState, outboundDeviceState]);

  const handleSubmit = () => {
    const { resellerId, outboundType, notes } = form.getFieldsValue();
    if (actionType === "in") {
      inboundDevice({
        deviceIdOrSN: deviceId,
        body: { notes },
      });
    }
    if (actionType === "out") {
      if (outboundType === "" || outboundType === undefined) {
        form.setFields([{ name: "outboundType", errors: ["请选择类型"] }]);
        return;
      }
      outboundDevice({
        deviceIdOrSN: deviceId,
        body: { resellerId, outboundType, notes },
      });
    }
  };

  const actionTypeMap = {
    in: "入库",
    out: "出库",
  };

  return (
    <Drawer
      open
      title={"设备" + actionTypeMap[actionType]}
      width={500}
      onClose={onClose}
      closeIcon={false}
      footer={
        <Flex justify="end">
          <Space>
            <Button onClick={onClose}>取 消</Button>
            <Button type="primary" onClick={handleSubmit} loading={loading}>
              确 定
            </Button>
          </Space>
        </Flex>
      }
    >
      <Form form={form} labelCol={{ span: 5 }} wrapperCol={{ span: 19 }} style={{ marginLeft: 36 }}>
        {actionType === "out" && (
          <>
            <Form.Item label="经销商" name="resellerId">
              <ResellerSelect placeholder="请输入经销商名" style={{ width: 240 }} />
            </Form.Item>
            <Form.Item label="类型" name="outboundType" rules={[{ required: true, message: "请选择类型" }]}>
              <StockTypeSelect placeholder="请选择类型" allowClear style={{ width: 240 }} />
            </Form.Item>
          </>
        )}
        <Form.Item label="备注" name="notes">
          <Input.TextArea
            placeholder="请输入备注,非必填"
            autoComplete="off"
            autoSize={{ minRows: 4, maxRows: 4 }}
            allowClear
          />
        </Form.Item>
      </Form>
    </Drawer>
  );
};

export default StockEditDrawer;
