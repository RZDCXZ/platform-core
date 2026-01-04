import { CreateResellerDto } from "@haivivi/pms-sdk-ts";
import { Button, Drawer, Flex, Form, Input, message } from "antd";
import { Space } from "antd/lib";

import { resellerApiErrorMap } from "src/features/reseller";
import { useApi } from "src/lib/react-api";
import { ApiError, pms } from "src/services";

import { ApiErrors } from "./reseller-edit.page";

type ResellerAddDrawerProps = {
  onClose?: () => void;
  onSubmit?: () => void;
  onSuccess?: () => void;
};

const ResellerAddDrawer: React.FC<ResellerAddDrawerProps> = (props) => {
  const { onClose: handleClose, onSubmit } = props;
  const [form] = Form.useForm();

  const onSuccess = () => {
    message.success("新建成功");
    onSubmit();
  };
  const onFailure = (err: ApiError) => {
    const ne = ApiErrors(err, resellerApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => {
        form.setFields([{ name: key, errors: [ne.message[key]] }]);
      });
    } else {
      message.error(ne.message as string);
    }
  };
  const [, createReseller] = useApi(pms.createReseller, { onSuccess, onFailure });

  const handleSubmit = async (values: CreateResellerDto) => {
    if (!values.name) {
      form.setFields([{ name: "name", errors: ["请输入经销商名"] }]);
      return;
    }

    if (!values.bu) {
      form.setFields([{ name: "bu", errors: ["请输入商业单位"] }]);
      return;
    }

    try {
      await createReseller({ body: { ...values } });
      props.onSuccess?.();
    } catch (error) {
      console.log(error);
      message.error(error.message);
    }
  };

  return (
    <Drawer
      open
      title="添加经销商"
      width={500}
      onClose={handleClose}
      closeIcon={false}
      footer={
        <Flex justify="end">
          <Space>
            <Button onClick={handleClose}>取 消</Button>
            <Button type="primary" onClick={() => handleSubmit(form.getFieldsValue())}>
              确 定
            </Button>
          </Space>
        </Flex>
      }
    >
      <Form form={form} labelCol={{ span: 5 }} wrapperCol={{ span: 19 }} style={{ marginLeft: 36 }}>
        <Form.Item label="经销商名" name="name" rules={[{ required: true, message: "请输入经销商名" }]}>
          <Input placeholder="请输入经销商名" style={{ width: 240 }} />
        </Form.Item>
        <Form.Item label="描述" name="description">
          <Input placeholder="请输入" style={{ width: 240 }} />
        </Form.Item>
        <Form.Item label="商业单位" name="bu" rules={[{ required: true, message: "请输入商业单位" }]}>
          <Input placeholder="请输入商业单位" style={{ width: 240 }} />
        </Form.Item>
      </Form>
    </Drawer>
  );
};

export default ResellerAddDrawer;
