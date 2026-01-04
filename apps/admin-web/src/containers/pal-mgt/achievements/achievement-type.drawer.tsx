import { AchievementType } from "@haivivi/pal-sdk-ts";
import { Button, Drawer, Flex, Form, Input, InputNumber, message, Popconfirm } from "antd";

import { useApi } from "src/lib/react-api";
import { pal } from "src/services";

interface DrawerProps {
  handleClose: () => void;
  onRefresh?: () => void;
  achievementType?: AchievementType;
}

const AchievementTypeDrawer = (props: DrawerProps) => {
  const [createState, createAchievementType] = useApi(pal.createAchievementType);
  const [updateState, updateAchievementType] = useApi(pal.updateAchievementType);
  const [deleteState, deleteAchievementType] = useApi(pal.deleteAchievementType, {
    onSuccess: () => {
      message.success("删除成功");
      props.handleClose();
      props.onRefresh();
    },
    onFailure: (err: any) => {
      message.error(err.message);
    },
  });

  const isAddNew = props.achievementType === undefined;

  const loading = createState.loading || updateState.loading || deleteState.loading;
  const [form] = Form.useForm();
  const handleSave = async () => {
    try {
      const achievementType = await form.validateFields();

      if (isAddNew) {
        await createAchievementType({
          body: {
            name: achievementType.name,
            displayOrder: achievementType.displayOrder || 0,
          },
        });
      } else {
        await updateAchievementType({
          achievementTypeId: (props.achievementType as AchievementType).id,
          body: {
            name: achievementType.name,
            displayOrder: achievementType.displayOrder || 0,
          },
        });
      }

      props.handleClose();
      props.onRefresh && props.onRefresh();
    } catch (error) {
      console.log(error);
    }
  };

  const initialValue = isAddNew
    ? {
        displayOrder: 0,
      }
    : { ...props.achievementType, displayOrder: props.achievementType?.displayOrder || 0 };

  return (
    <Drawer
      open
      title={isAddNew ? "新建分类" : "编辑分类"}
      width={600}
      closeIcon={false}
      placement="right"
      onClose={props.handleClose}
      footer={
        <Flex justify="space-between">
          <Popconfirm
            title="删除成就"
            description="确认删除成就?"
            okText="确定"
            cancelText="取消"
            onConfirm={() => {
              deleteAchievementType({ achievementTypeId: (props.achievementType as AchievementType).id });
            }}
          >
            {!isAddNew && (
              <Button danger loading={deleteState.loading}>
                删除
              </Button>
            )}
          </Popconfirm>

          <Flex gap={5} justify="flex-end">
            <Button onClick={props.handleClose}>取 消</Button>
            <Button loading={loading} type="primary" onClick={handleSave}>
              确 定
            </Button>
          </Flex>
        </Flex>
      }
    >
      <Form
        initialValues={initialValue}
        form={form}
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        autoComplete="off"
        disabled={loading}
      >
        <Form.Item label="成就分类" name="name" rules={[{ required: true, message: "请填写" }]}>
          <Input placeholder="请填写" />
        </Form.Item>
        <Form.Item label="展示顺序" name="displayOrder">
          <InputNumber style={{ minWidth: 150 }} placeholder="请填写展示顺序" />
        </Form.Item>
      </Form>
    </Drawer>
  );
};

export default AchievementTypeDrawer;
