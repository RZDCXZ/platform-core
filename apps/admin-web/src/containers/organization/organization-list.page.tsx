import { EventEmitter } from 'events';

import { EditOutlined, MinusCircleOutlined, PlusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { ListUsersRequest, Namespace, User } from '@haivivi/auth-sdk-ts';
import {
  Button,
  Checkbox,
  Col,
  Flex,
  Form,
  Input,
  message,
  Popconfirm,
  Row,
  Space,
  Spin,
  Tree,
  Typography,
} from 'antd';
import { isArray, isEmpty } from 'lodash';
import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import { AdColumnsType, AdTable } from 'src/components/antd/ad-table';
import { CORP_NS, ROOT_NS } from 'src/config';
import { useUserList } from 'src/features/admin-user';
import { listToTree, useNamespaceList } from 'src/features/namespace';
import { getPhoneNumber } from 'src/features/phone/crud';
import { RoleSelect } from 'src/features/role';
import { useScopesList } from 'src/features/scope';
import { useSearch } from 'src/hook/search';
import { Omits } from 'src/lib/lang/ts-helpers';
import { useApi } from 'src/lib/react-api';
import { useSlice } from 'src/lib/react-slice';
import { auth } from 'src/services';

import NamespaceEditor from './organization.editor';

export const eventBus = new EventEmitter();

const phoneRegex = /^[0-9]+$/i;
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export type OrganizationSearchValue = { showSub?: boolean } & Omits<ListUsersRequest, []>;
type SearchFormProps = {
  initialValues?: OrganizationSearchValue;
  onSearch?: (values: OrganizationSearchValue) => void;
};
export type EditNamespace = {
  ns: Omits<Namespace, ['isScope', 'ns']>;
  isEdit: boolean;
  isScope?: boolean;
};

type State = {
  editUser?: User;
  editNamespace?: EditNamespace;
  namespaceEditorVisible: boolean;
  namespaceDeleteVisible: boolean;
};

const initState: State = {
  namespaceEditorVisible: false,
  namespaceDeleteVisible: false,
};

const reducers = {
  openNamespaceEditor(state: State, Namespace?: EditNamespace) {
    state.namespaceEditorVisible = true;
    state.editNamespace = Namespace;
  },
  closeNamespaceEditor(state: State) {
    state.namespaceEditorVisible = false;
    state.editNamespace = undefined;
  },
  openNamespaceDelete(state: State) {
    state.namespaceDeleteVisible = true;
  },
  closeNamespaceDelete(state: State) {
    state.namespaceDeleteVisible = false;
  },
};

const defaultQuery: OrganizationSearchValue = {
  _limit: 10,
  _offset: 0,
  _sort: ListUsersRequest.Sort.CREATE_AT_DESC,
  showSub: true,
  ns_scope: [ROOT_NS],
  ns: [ROOT_NS],
  scope: [ROOT_NS],
};

const toQuery = (search: OrganizationSearchValue): ListUsersRequest => {
  const values = Object.keys(search).length === 0 ? defaultQuery : search;
  const { ns, ns_scope, showSub, ...rest } = values;
  const nsFilter = showSub ? { ns_scope: ns, ns: undefined } : { ns, ns_scope: undefined };

  return { ...defaultQuery, ...rest, ...nsFilter };
};

const SearchForm: React.FC<SearchFormProps> = (props) => {
  const { initialValues, onSearch } = props;
  const [form] = Form.useForm();
  if (Object.keys(initialValues).length === 0) {
    form.resetFields();
  }

  return (
    <Flex>
      <Form form={form} initialValues={initialValues} layout={'inline'}>
        <Form.Item name="q">
          <Input placeholder="请输入昵称/手机号/邮箱" allowClear />
        </Form.Item>
        <Form.Item name="roles">
          <RoleSelect placeholder="请选择角色" allowClear style={{ width: 196 }} />
        </Form.Item>
      </Form>
      <Button
        type="primary"
        onClick={() => {
          const value = form.getFieldsValue();
          if (value.q === '') {
            onSearch({
              ...initialValues,
              nickname_like: undefined,
              phone: undefined,
              email: undefined,
              roles: value.roles,
              _limit: 10,
              _offset: 0,
            });
          } else if (phoneRegex.test(value.q)) {
            onSearch({ ...initialValues, phone: value.q, roles: value.roles, _offset: 0 });
          } else if (emailRegex.test(value.q)) {
            onSearch({ ...initialValues, email: value.q, roles: value.roles, _offset: 0 });
          } else {
            onSearch({ ...initialValues, nickname_like: value.q, roles: value.roles, _offset: 0 });
          }
        }}
      >
        查询
      </Button>
    </Flex>
  );
};

const OrganizationListPage: React.FC = () => {
  const nav = useNavigate();
  const [search, setSearch] = useSearch(defaultQuery);
  const [{ editNamespace, namespaceEditorVisible, namespaceDeleteVisible }, dispatch] = useSlice(reducers, initState);
  const [{ result, loading, request = {}, total }] = useUserList(toQuery(search));
  const [{ result: scopes = [] }, listScopes] = useScopesList();
  const currentScope = scopes.find(
    (scope) => scope.ns === (isArray(search.scope) ? search.scope[0] : search.scope || defaultQuery.scope)
  );

  const [{ result: namespaces = [], loading: listNamespacesLoading }, listNamespaces] = useNamespaceList({
    parent_scope: isArray(search.scope) ? search.scope : [search.scope || defaultQuery.scope],
    _limit: 1000,
  });

  const { _limit: limit = 10, _offset: offset = 0 } = request;
  const selectedNs = (isArray(search.ns) ? search.ns[0] : search.ns) || CORP_NS;
  const selectedNamespace = useMemo(
    () =>
      namespaces.find((item) => item.ns === selectedNs)
        ? namespaces.find((item) => item.ns === selectedNs)
        : scopes.find((item) => item.ns === selectedNs),
    [namespaces, scopes, selectedNs]
  );
  useEffect(() => {
    listScopes({ _limit: 1000 });
  }, [search.scope]);

  const [namespaceDeleteState, deleteNamespace] = useApi(auth.deleteNamespace, {
    onSuccess: () => {
      message.success('删除成功');
      handleRefreshNamespaces();
    },
    onFailure: (err) => {
      message.error(`删除失败: ${err.message}`);
    },
  });

  // 搜索、分页、排序触发
  const handleSearch = (values: OrganizationSearchValue) => {
    setSearch({
      ...(Object.keys(search).length === 0 ? defaultQuery : search), // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };

  const handleRefreshNamespaces = () => listNamespaces({ parent_scope: search.ns_scope, _limit: 1000 });

  const handlenamespaceDeleteCheck = (newOpen: boolean) => {
    if (!newOpen) {
      dispatch.closeNamespaceDelete();
      return;
    }

    // 确保该分组下没有用户
    if (total > 0) {
      message.warning('请将该分组下用户移出后再次尝试删除');
      return;
    }

    // 确保该分组下没有子分组
    const subNamespaces = namespaces.filter((item) => selectedNs === item.parent);
    if (subNamespaces.length > 0) {
      message.warning('请将该分组下子分组移出后再次尝试删除');
      return;
    }

    dispatch.openNamespaceDelete();
  };

  const handleChangeShowSub = (showSub: boolean) => {
    setSearch({ ...(Object.keys(search).length === 0 ? defaultQuery : search), showSub, _offset: 0 });
  };

  const handleSelectNs = (keys: string[]) => {
    if (isEmpty(keys)) {
      return;
    }

    const key = keys[0];
    if (key === selectedNs) {
      return;
    }

    setSearch({ ...(Object.keys(search).length === 0 ? defaultQuery : search), ns: [key], _offset: 0 });
  };

  const columns: AdColumnsType<User> = [
    {
      title: '用户ID',
      dataIndex: 'id',
      render: (value) => {
        return <Link to={`/organization/user/${value}/info`}>{value.slice(-6)}</Link>;
      },
    },
    {
      title: '昵称',
      dataIndex: 'nickname',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      compute: (value, record) => getPhoneNumber({ dialingPrefix: record.dialingPrefix, phone: value }),
    },
    {
      title: '邮箱',
      dataIndex: 'email',
    },
    {
      title: '用户名',
      dataIndex: 'username',
    },
    {
      title: '角色',
      dataIndex: 'roles',
      compute: (val: string[]) => val.join(', '),
    },
  ];

  return (
    <Row gutter={24}>
      <Col span={6}>
        <Container>
          <Spin spinning={listNamespacesLoading}>
            {!listNamespacesLoading && (
              <>
                <Row style={{ marginBottom: 16 }} justify="space-between" align="middle">
                  <Col>
                    <Space>
                      <Typography.Link
                        style={{ fontSize: 16, color: 'black' }}
                        strong
                        onClick={() => handleSelectNs([currentScope.ns])}
                      >
                        {currentScope?.name}
                      </Typography.Link>
                      <EditOutlined
                        style={{ color: 'rgba(21,170,250,1)' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch.openNamespaceEditor({
                            ns: {
                              id: currentScope.id,
                              key: currentScope.key,
                              name: currentScope.name,
                              desc: currentScope.desc,
                              passwordRegExp: currentScope.passwordRegExp,
                              registerDefaultRoles: currentScope.registerDefaultRoles,
                              sms: currentScope.sms,
                              email: currentScope.email,
                              phoneQuickAuth: currentScope.phoneQuickAuth,
                              syncRecipient: currentScope.syncRecipient,
                            },
                            isEdit: true,
                            isScope: true,
                          });
                        }}
                      />
                      <PlusOutlined
                        style={{ color: 'rgba(21,170,250,1)' }}
                        onClick={() =>
                          dispatch.openNamespaceEditor({
                            isEdit: false,
                            ns: {
                              id: '',
                              parent: isArray(search?.ns_scope) ? search.ns_scope[0] : search.ns_scope,
                              name: '',
                              key: '',
                            },
                          })
                        }
                      />
                    </Space>
                  </Col>
                  {namespaces.length !== 0 && (
                    <Col>
                      <Checkbox defaultChecked onChange={(e) => handleChangeShowSub(e.target.checked)}>
                        包含子分组成员
                      </Checkbox>
                    </Col>
                  )}
                </Row>
                <Typography.Text>{currentScope?.desc}</Typography.Text>
                <Tree
                  style={{ marginTop: 24 }}
                  treeData={listToTree(
                    namespaces,
                    isArray(search.scope) ? search.scope[0] : search.scope || defaultQuery.scope
                  )}
                  selectedKeys={[selectedNs]}
                  showLine
                  onSelect={handleSelectNs}
                  defaultExpandAll
                  blockNode
                  titleRender={(nodeData) => (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <Typography.Text
                        ellipsis={{ tooltip: `${nodeData.title}` }}
                        style={{ marginRight: 12, maxWidth: '100px' }}
                      >
                        {nodeData.title}
                      </Typography.Text>
                      {selectedNs === nodeData.key && (
                        <Space>
                          <EditOutlined
                            onClick={(e) => {
                              e.stopPropagation();

                              const ns = namespaces.find((n) => n.id === nodeData.id);
                              const sms = ns?.sms;
                              const email = ns?.email;
                              const phoneQuickAuth = ns?.phoneQuickAuth;
                              const syncRecipient = ns?.syncRecipient;
                              dispatch.openNamespaceEditor({
                                ns: {
                                  id: nodeData.id,
                                  key: nodeData.text,
                                  name: nodeData.title,
                                  desc: nodeData.desc,
                                  sms,
                                  email,
                                  phoneQuickAuth,
                                  syncRecipient,
                                },
                                isEdit: true,
                              });
                            }}
                          />
                          <PlusCircleOutlined
                            onClick={(e) => {
                              e.stopPropagation();
                              dispatch.openNamespaceEditor({
                                ns: { id: '', parent: nodeData.key, name: '', key: '' },
                                isEdit: false,
                              });
                            }}
                          />
                          {selectedNs !== (isArray(search?.ns_scope) ? search?.ns_scope[0] : search?.ns_scope) && (
                            <Popconfirm
                              title="确认删除该分组吗？"
                              open={namespaceDeleteVisible}
                              onOpenChange={handlenamespaceDeleteCheck}
                              okButtonProps={{ loading: namespaceDeleteState.loading }}
                              onConfirm={() => {
                                deleteNamespace({ namespaceId: nodeData.id });
                              }}
                              onCancel={() => dispatch.closeNamespaceDelete()}
                            >
                              <MinusCircleOutlined />
                            </Popconfirm>
                          )}
                        </Space>
                      )}
                    </div>
                  )}
                />
              </>
            )}
          </Spin>
        </Container>
      </Col>
      <Col span={18}>
        <AdTable
          style={{ flex: 1 }}
          columns={columns}
          title={selectedNamespace?.name}
          rowKey="id"
          loading={loading}
          showColumnsFilter={false}
          scroll={{ x: 'max-content' }}
          dataSource={result}
          onAddNew={() => nav(`/organization/user/new?ns_scope=${search.ns_scope}`)}
          onChange={handleSearch}
          pagination={{
            total,
            current: offset / limit + 1,
            pageSize: limit,
          }}
          extraTools={<SearchForm initialValues={search} onSearch={handleSearch} />}
        />
      </Col>
      {namespaceEditorVisible && (
        <NamespaceEditor
          namespace={editNamespace}
          onClose={async () => {
            dispatch.closeNamespaceEditor();
            const scopeList = await listScopes({ _limit: 1000 });
            eventBus.emit('refreshScope', scopeList);
          }}
          onFinish={handleRefreshNamespaces}
        />
      )}
    </Row>
  );
};

export default OrganizationListPage;

const Container = styled.div`
  background-color: white;
  padding: 16px 24px;
  overflow: auto;
  height: 100%;
`;
