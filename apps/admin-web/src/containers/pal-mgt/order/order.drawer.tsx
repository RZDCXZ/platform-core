import { PlanChannel, PlanType } from "@haivivi/pal-sdk-ts";
import { Button, Drawer, Flex, Form, Input, message } from "antd";

import { AsyncUserSelect } from "src/features/pal-user";
import { PlanSelect } from "src/features/plan";
import { useApi } from "src/lib/react-api";
import { pal } from "src/services";

interface DrawerProps {
  handleClose: () => void;
  onRefresh?: () => void;
}

const OrderDrawer = (props: DrawerProps) => {
  const [createState, createOrder] = useApi(pal.createOrder);
  const loading = createState.loading;
  const [form] = Form.useForm();
  const handleSave = async () => {
    try {
      const order = await form.validateFields();
      await createOrder({
        body: {
          ...order,
          channel: PlanChannel.TEST,
        },
      });
      await props.handleClose();
      await props.onRefresh();
    } catch (error) {
      console.log(error);
      message.error(error.message);
    }
  };

  return (
    <Drawer
      open
      title="创建订单"
      width={600}
      closeIcon={false}
      placement="right"
      onClose={props.handleClose}
      footer={
        <Flex gap={5} justify="flex-end">
          <Button onClick={props.handleClose}>取 消</Button>
          <Button loading={loading} type="primary" onClick={handleSave}>
            保 存
          </Button>
        </Flex>
      }
    >
      <Form form={form} labelCol={{ span: 6 }} wrapperCol={{ span: 18 }} autoComplete="off" disabled={loading}>
        <Form.Item label="用户" name="uid" rules={[{ required: true, message: "请选择用户" }]}>
          <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" />
        </Form.Item>
        <Form.Item label="套餐" name="planId" rules={[{ required: true, message: "请选择套餐" }]}>
          <PlanSelect
            type={PlanType.ONE_TIME}
            placeholder="请选择套餐"
            showSearch
            suffixIcon={null}
            filterOption={null}
            optionFilterProp="children"
          />
        </Form.Item>
        <Form.Item label="描述" name="description">
          <Input placeholder="请输入描述" />
        </Form.Item>
      </Form>
    </Drawer>
  );
};

export default OrderDrawer;
