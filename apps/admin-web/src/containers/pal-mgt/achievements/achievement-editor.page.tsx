import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, InputNumber, message, Space, Spin } from 'antd';
import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { CommonUploader } from 'src/components/uploader';
import { AchievementTypeSelect, useAchievement } from 'src/features/achievements';
import { useApi } from 'src/lib/react-api';
import { pal } from 'src/services';

const Header = styled.div`
  width: calc(100% + 48px);
  margin: -24px -24px 24px -24px;
  padding: 24px;
  background-color: white;
  .title {
    font-size: 20px;
    font-weight: 650;
  }
`;

const Body = styled.div`
  width: 100%;
  background: white;
  padding: 24px;
  display: flex;
  justify-content: center;
`;

const AchievementEditorPage = () => {
  const navigate = useNavigate();
  const localtion = useLocation();
  const params = useParams();

  const isEdit = !localtion.pathname.endsWith('new');

  const [form] = Form.useForm();

  const backTo = useMemo(() => {
    if (isEdit && params.id) {
      return `/pal/setting/achievements/${params.id}`;
    } else {
      return '/pal/setting/achievements';
    }
  }, [isEdit, params.id]);

  const [{ result: achievement, fetched, error }] = useAchievement(params.id);

  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');
    navigate(backTo, { replace: true });
  };
  const onFailure = (err) => {
    message.error(err.message);
  };

  const [updateState, updateAchievement] = useApi(pal.updateAchievement, { onSuccess, onFailure });
  const [createState, createAchievement] = useApi(pal.createAchievement, { onSuccess, onFailure });

  const handleFinished = async () => {
    try {
      const achievement = await form.validateFields();
      if (!isEdit) {
        await createAchievement({
          body: { ...achievement, displayOrder: achievement.displayOrder || 0 },
        });
      } else {
        const badge = achievement.badge === undefined ? '' : achievement.badge;
        const badgeInactive = achievement.badgeInactive === undefined ? '' : achievement.badgeInactive;
        await updateAchievement({
          achievementId: params.id,
          body: {
            ...achievement,
            displayOrder: achievement.displayOrder || 0,
            badge,
            badgeInactive,
          },
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="成就" />;
    }
  }

  const initialValue = isEdit
    ? {
        ...achievement,
        achievementTypeId: achievement?.achievementType?.id,
        displayOrder: achievement?.displayOrder || 0,
      }
    : { displayOrder: 0 };

  const loading = createState.loading || updateState.loading;

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑成就' : '新建成就'}</div>
      </Header>
      <div style={{ marginTop: 12 }} />

      <Body>
        <Form
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          initialValues={initialValue}
          autoComplete="off"
          disabled={loading}
          onFinish={handleFinished}
        >
          <Form.Item label="成就" name="name" rules={[{ required: true, message: '请填写成就' }]}>
            <Input placeholder="请填写" />
          </Form.Item>
          <Form.Item name="achievementTypeId" label="成就分类" rules={[{ required: true, message: '请选择成就分类' }]}>
            <AchievementTypeSelect placeholder="请选择" />
          </Form.Item>
          <Form.Item label="匹配提示词" name="matchingPrompt" rules={[{ required: true, message: '请输入匹配提示词' }]}>
            <Input.TextArea autoSize={{ minRows: 4 }} placeholder="请输入匹配提示词，用以判断是否满足达成成就的条件" />
          </Form.Item>
          <Form.Item label="简要介绍" name="summary" rules={[{ required: true, message: '请填写简要介绍' }]}>
            <Input placeholder="输入简要介绍，用于在获得成就时的弹窗上展示" />
          </Form.Item>
          <Form.Item label="详细介绍" name="detail" rules={[{ required: true, message: '请输入详细介绍' }]}>
            <Input.TextArea autoSize={{ minRows: 4 }} placeholder="请输入详细介绍，用于在已获得的成就详情页上展示" />
          </Form.Item>
          <Form.Item
            label="徽章图片-完成"
            name="badge"
            rules={[{ required: true, message: '请上传成就激活时的徽章图片' }]}
          >
            <CommonUploader dir={uploadPaths.achievement.badge(isEdit ? achievement?.id : undefined)} maxFiles={1} />
          </Form.Item>
          <Form.Item
            label="徽章图片-未完成"
            name="badgeInactive"
            rules={[{ required: true, message: '请上传成就未激活时的徽章图片' }]}
          >
            <CommonUploader
              dir={uploadPaths.achievement.badgeInactive(isEdit ? achievement?.id : undefined)}
              maxFiles={1}
            />
          </Form.Item>

          <Form.Item label="展示顺序" name="displayOrder">
            <InputNumber style={{ minWidth: 150 }} placeholder="请填写展示顺序" />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" loading={loading} htmlType="submit">
                提交
              </Button>
              <Button
                type="default"
                danger
                disabled={loading}
                onClick={() => {
                  // go back
                  navigate(backTo, { replace: true });
                }}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
    </>
  );
};

export default AchievementEditorPage;
