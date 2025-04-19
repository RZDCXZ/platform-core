import { ListUsersRequest, User } from '@haivivi/auth-sdk-ts';
import { Button, Flex, Form, Input, InputProps, Modal, Select, SelectProps } from 'antd';
import { isMongoId } from 'class-validator';
import { useEffect, useState } from 'react';

import { AdColumnsType, AdTable } from 'src/components/antd/ad-table';
import { PAL_USER_SCOPES } from 'src/config';
import { useUserList } from 'src/features/admin-user/crud';
import { getPhoneNumber } from 'src/features/phone/crud';
import { useApi } from 'src/lib/react-api';
import { auth } from 'src/services';

export function AsyncUserSelect({ ...props }: InputProps) {
  const [, getUser] = useApi(auth.getUser);
  const [visible, setVisible] = useState(false);
  const [displayValue, setDisplayValue] = useState('');
  const [initialSearch, setInitialSearch] = useState('');

  const handleSetDisplayValue = (user: User) => {
    const phoneString = getPhoneNumber({ dialingPrefix: user.dialingPrefix, phone: user.phone, defaultValue: '' });
    const searchValue = phoneString ? user.phone : user.nickname;
    setInitialSearch(searchValue);
    return phoneString ? `${user.id.slice(-6)} (${phoneString})` : `${user.id.slice(-6)} (无手机号)`;
  };

  const handleSelectUser = (user: User) => {
    setDisplayValue(handleSetDisplayValue(user));
    if (props.onChange) {
      props.onChange({ target: { value: user.id } } as React.ChangeEvent<HTMLInputElement>);
    }
    setVisible(false);
  };

  useEffect(() => {
    if (props.value) {
      getUser({ userId: props.value.toString() }).then((user) => {
        if (user) {
          setDisplayValue(handleSetDisplayValue(user));
        }
      });
    } else {
      setDisplayValue('');
      setInitialSearch('');
    }
  }, [props.value]);

  return (
    <div style={{ position: 'relative' }}>
      <Input
        {...props}
        value={displayValue}
        onClick={() => setVisible(true)}
        style={{ cursor: 'pointer' }}
        allowClear
      />
      {visible && (
        <UserModal
          onCancel={() => setVisible(false)}
          onSelectUser={handleSelectUser}
          initialValues={{ search: initialSearch }}
        />
      )}
    </div>
  );
}

interface ScopeSelectProps extends SelectProps {
  defaultFirst?: boolean;
}

export function ScopeSelect({ defaultFirst, ...props }: ScopeSelectProps) {
  const scopes = PAL_USER_SCOPES.split(',');

  useEffect(() => {
    if (defaultFirst && !props.value && scopes.length > 0) {
      const firstValue = scopes[0];
      props.onChange?.(firstValue, {
        value: firstValue,
        label: firstValue,
        key: firstValue,
      });
    }
  }, []);

  return (
    <Select placeholder="请选择用户来源" showSearch optionFilterProp="children" {...props}>
      {scopes.map((scope) => (
        <Select.Option key={scope} value={scope}>
          {scope}
        </Select.Option>
      ))}
    </Select>
  );
}

interface UserModalProps {
  onCancel: () => void;
  onSelectUser: (user: User) => void;
  initialValues?: Record<string, any>;
}

type UserListSearchValues = ListUsersRequest & {
  search?: string;
};

const defaultQuery: UserListSearchValues = {
  _limit: 10,
  _offset: 0,
  _sort: ListUsersRequest.Sort.CREATE_AT_DESC,
  scope: PAL_USER_SCOPES.split(','),
};

const toUserModalQuery = (search: UserListSearchValues): ListUsersRequest => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const { search: _search, ...rest } = search;
  if (_search) {
    if (isMongoId(_search)) {
      rest.id = [_search];
    } else if (emailRegex.test(_search)) {
      rest.email = _search;
    } else {
      rest.phone = _search;
    }
  }
  return { ...defaultQuery, ...rest, scope: search.scope || defaultQuery.scope };
};

export function UserModal({ onCancel, onSelectUser, initialValues }: UserModalProps) {
  const [form] = Form.useForm();
  const [search, setSearch] = useState<UserListSearchValues>(initialValues);
  const [userListState] = useUserList(toUserModalQuery(search));

  const handleSearch = (values) => {
    setSearch({
      ...search,
      _offset: 0,
      ...values,
    });
  };

  const columns: AdColumnsType<User> = [
    {
      title: '用户昵称',
      dataIndex: 'nickname',
      key: 'nickname',
      render: (text, record) => {
        return text || '-';
      },
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      render: (_, record) => {
        return getPhoneNumber({
          dialingPrefix: record.dialingPrefix,
          phone: record.phone,
          defaultValue: '无手机号',
        });
      },
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      render: (text) => text || '-',
    },
    {
      title: '用户来源',
      dataIndex: 'scope',
      key: 'scope',
      render: (text) => text || '-',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Button type="link" onClick={() => onSelectUser(record)}>
          选择
        </Button>
      ),
    },
  ];

  return (
    <Modal title="查找用户" open={true} onCancel={onCancel} footer={null} width={800}>
      <Flex justify="space-between" align="center" style={{ marginBottom: 20, marginLeft: 20 }}>
        <Form
          form={form}
          layout="inline"
          style={{ display: 'flex', alignItems: 'center' }}
          onFinish={handleSearch}
          initialValues={search}
        >
          <Form.Item name="scope">
            <ScopeSelect style={{ minWidth: '200px' }} placeholder="请选择用户来源" allowClear />
          </Form.Item>
          <Form.Item name="search">
            <Input style={{ width: 300 }} placeholder="请输入用户 ID /手机号(不含区号)/邮箱" allowClear />
          </Form.Item>

          <Form.Item>
            <Button htmlType="submit" type="primary" loading={userListState.loading} style={{ marginLeft: 10 }}>
              查询
            </Button>
          </Form.Item>
        </Form>
      </Flex>

      <AdTable
        columns={columns}
        dataSource={userListState.result}
        bordered
        size="small"
        onChange={handleSearch}
        showColumnsFilter={false}
        showHeader={false}
        loading={userListState.loading}
        pagination={{
          total: userListState.total,
          current: Math.max(1, (search._offset || 0) / (search._limit || 10) + 1),
          pageSize: search._limit || 10,
        }}
      />
    </Modal>
  );
}
