import { Button, Empty, Form, message, Space, Spin } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import { styled } from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { GtmLabelsSelect } from "src/features/campaigns";
import { membershipApiErrorMap, useMembershipByUid } from "src/features/membership";
import { useApi } from "src/lib/react-api";
import { ApiError, pal, passPalApiErrors } from "src/services";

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

const MembershipEditPage: React.FC = () => {
  const [form] = Form.useForm();
  const nav = useNavigate();
  const params = useParams();

  const onSuccess = () => {
    message.success("编辑成功");

    nav(`/pal/users/${params.id}/info`, { replace: true });
  };

  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, membershipApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [{ result: membership, loading, fetched, error }] = useMembershipByUid(params.id);

  const [updateState, updateMembership] = useApi(pal.updateMembership, { onSuccess, onFailure });

  // 请求未结束
  if (!fetched) return <Spin />;

  if (error) {
    return <ErrorBoundary error={error} resourceName="会员" />;
  }

  if (!membership && fetched) {
    return <Empty description="没有找到会员信息" />;
  }

  const initialValues = {
    gtmLabels: membership?.gtmLabels || [],
  };

  const handleFinished = () => {
    if (membership?.id) {
      updateMembership({
        membershipId: membership.id,
        body: {
          gtmLabels: form.getFieldValue("gtmLabels"),
        },
      });
    }
  };

  return (
    <>
      <Header>
        <div className="title">编辑会员</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleFinished}
          initialValues={initialValues}
        >
          <Form.Item label="gtm标记" name="gtmLabels">
            <GtmLabelsSelect placeholder="gtm标记" />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={updateState.loading}>
                确定
              </Button>

              <Button
                disabled={loading}
                type="default"
                onClick={() => {
                  nav(-1);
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

export default MembershipEditPage;
