import { UserOutlined } from '@ant-design/icons';
import { DeviceLogType, PointUpdateType } from '@haivivi/pal-sdk-ts';
import { Avatar, Form, InputNumber, Modal } from 'antd';
import { Spin } from 'antd/lib';
import { useState } from 'react';
import { Outlet, UIMatch, useMatches, useParams } from 'react-router-dom';

import DetailLayout, { LinkProps, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useMembershipByUid } from 'src/features/membership';
import { useUser } from 'src/features/pal-user';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pal } from 'src/services';

type UserDetailLayoutProps = {
  entries?: Entry[];
};

const UserDetailLayout: React.FC<UserDetailLayoutProps> = ({ entries }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const [form] = Form.useForm();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isAddPoint, setIsAddPoint] = useState(false);

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems: any = getMenuItems(entries, findMatch.pathname + '/');

  const [{ result: user, fetched: userFetched, error: userError }] = useUser(id);

  const [membershipState, getMembership] = useMembershipByUid(id);
  const { result: membership, fetched: membershipFetched, error: membershipError } = membershipState;

  if (!userFetched || !membershipFetched) return <Spin />;

  if (userError || membershipError) {
    return <ErrorBoundary error={userError || membershipError} resourceName="用户" />;
  }

  // show modal
  const handleAdd = () => {
    form.resetFields();
    setIsAddPoint(true);
    setIsModalVisible(true);
  };
  const handleSubtract = () => {
    form.resetFields();
    setIsAddPoint(false);
    setIsModalVisible(true);
  };
  const handleOk = () => {
    form
      .validateFields()
      .then(async (values) => {
        if (isAddPoint) {
          await pal.membershipAddPoint({
            membershipId: membership.id,
            body: {
              amount: values.amount,
              type: PointUpdateType.ADJUST,
            },
          });
        } else {
          await pal.membershipSubtractPoint({
            membershipId: membership.id,
            body: {
              amount: values.amount,
              type: PointUpdateType.ADJUST,
            },
          });
        }
        setIsModalVisible(false);
        handleRefresh();
      })
      .catch((err) => {
        console.error(err);
      });
  };
  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleRefresh = () => {
    getMembership();
  };

  const links: LinkProps[] = [
    {
      url: `/pal/virtual-devices?uid=${id}`,
      label: '虚拟设备',
      disabled: !Boolean(id),
    },
    // {
    //   url: `/platform/pms/devices/devices?uid=${id}`,
    //   label: '物理设备', // 现在 device 里不保存 user 信息，无法跳转查询
    //   disabled: !Boolean(id),
    // },
    {
      url: `/pal/logs/device-log-timeline?_offset=0&types=${DeviceLogType.AIOT_INPUT_MESSAGE}&types=${DeviceLogType.AITO_OUTPUT_MESSAGE}&userId=${id}`,
      label: '对话日志',
      disabled: !Boolean(id),
    },
    {
      url: `/pal/logs/device-log-timeline?_offset=0&userId=${id}`,
      label: '全部日志',
      disabled: !Boolean(id),
    },
    {
      url: `/pal/membership/user-checkin?_offset=0&userId=${id}`,
      label: '用户打卡记录',
      disabled: !Boolean(id),
    },
    {
      url: `/pal/membership/gear-checkin?_offset=0&userId=${id}`,
      label: '设备打卡记录',
      disabled: !Boolean(id),
    },
  ];

  const operators: OperatorProps[] = [
    {
      url: `/pal/virtual-devices/new?uid=${id}`,
      label: '创建虚拟设备',
    },
    {
      url: `/pal/users/${id}/edit-membership`,
      label: '编辑会员信息',
    },
    {
      url: `/pal/users/${id}/redeem-gift-card`,
      label: '兑换礼品卡',
    },
    {
      customOp: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a rel="noopener noreferrer" onClick={handleAdd}>
          增加积分
        </a>
      ),
    },
    {
      customOp: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a rel="noopener noreferrer" onClick={handleSubtract}>
          减少积分
        </a>
      ),
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: '用户名',
          content: user?.nickname,
        }}
        icon={
          <Avatar
            style={{
              backgroundColor: '#01bafb',
              marginRight: 4,
            }}
            size={30}
            icon={<UserOutlined />}
          />
        }
        time={{
          createAt: user?.createAt && ymdhms(user?.createAt),
          updateAt: user?.updateAt && ymdhms(user?.updateAt),
        }}
        links={links}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ user, membership }} />
      {isModalVisible && (
        <Modal
          title={isAddPoint ? '增加积分' : '减少积分'}
          open={isModalVisible}
          onOk={handleOk}
          onCancel={handleCancel}
          styles={{ body: { padding: '20px 0' } }}
        >
          <Form form={form}>
            <Form.Item
              name="amount"
              label={isAddPoint ? '增加数值' : '减少数值'}
              rules={[
                { required: true },
                {
                  validator: (_, value) => {
                    if (value && !/^[1-9]\d*$/.test(value)) {
                      return Promise.reject(new Error('请输入正整数'));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <InputNumber min={1} placeholder="请输入" />
            </Form.Item>
          </Form>
        </Modal>
      )}
    </>
  );
};

export default UserDetailLayout;
