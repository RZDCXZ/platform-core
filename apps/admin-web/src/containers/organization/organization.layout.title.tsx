import { DownOutlined, PlusOutlined, UserOutlined } from '@ant-design/icons';
import { ListScopesRequest, Namespace } from '@haivivi/auth-sdk-ts';
import { Button, Divider, Dropdown, Empty, Input, Spin, theme, Typography } from 'antd';
import { Space } from 'antd/lib';
import React, { ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROOT_NS } from 'src/config';
import { useScopesList } from 'src/features/scope/crud';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';

import { eventBus, OrganizationSearchValue } from './organization-list.page';
import OrganizationScopeEditor from './organization.scope.editor';

interface State {
  dropdownVisible: boolean;
  modalVisible: boolean;
  initial: boolean;
  initScopesList: Namespace[] | undefined;
  currentScopesList: Namespace[] | undefined;
  hoverKey: string | undefined;
}

const reducers = {
  openDrowdown(state: State) {
    state.dropdownVisible = true;
  },
  closeDrowdown(state: State) {
    state.dropdownVisible = false;
    state.hoverKey = undefined;
  },
  initialize(state: State, scopes: Namespace[]) {
    state.initial = true;
    state.initScopesList = scopes;
  },
  setScopesList(state: State, scopes: Namespace[]) {
    state.currentScopesList = scopes;
  },
  openModal(state: State) {
    state.modalVisible = true;
  },
  closeModal(state: State) {
    state.modalVisible = false;
  },
  setHoverKey(state: State, key: string) {
    state.hoverKey = key;
  },
};

const initState: State = {
  dropdownVisible: false,
  initial: false,
  modalVisible: false,
  initScopesList: undefined,
  currentScopesList: undefined,
  hoverKey: undefined,
};

const defaultQuery: ListScopesRequest = {
  _limit: 1000,
};

const OrganizationLayoutTitle: React.FC = () => {
  const [search] = useSearch<OrganizationSearchValue>();
  const [state, listScopes] = useScopesList(defaultQuery);
  const nav = useNavigate();
  const { useToken } = theme;
  const { token } = useToken();
  const [{ dropdownVisible, modalVisible, initial, initScopesList, hoverKey, currentScopesList }, dispatch] = useSlice(
    reducers,
    initState
  );

  const style: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    borderRadius: token.borderRadiusLG,
    boxShadow: token.boxShadowSecondary,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'start',
    width: 240,
  };

  const hoverStyle = (key) => (hoverKey === key ? { backgroundColor: '#E6F7FF' } : { backgroundColor: 'white' });

  const dropdownRender = (_: ReactNode) => (
    <div style={style}>
      <div style={{ padding: 16, width: '100%', boxSizing: 'border-box' }}>
        <Input
          placeholder="请输入"
          allowClear
          onChange={(e) => {
            dispatch.setScopesList(
              initScopesList.filter((scope) => scope.name.toLowerCase().includes(e.target.value.toLowerCase()))
            );
          }}
        />
      </div>
      <Divider style={{ width: '100%', margin: 0 }} />
      {state.loading ? (
        <div
          style={{
            width: '100%',
            marginTop: 16,
            marginBottom: 8,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Spin />
        </div>
      ) : Boolean(currentScopesList) ? (
        <div style={{ maxHeight: 300, overflow: 'auto', width: '100%' }}>
          {currentScopesList.map((scope) => (
            <Typography.Link
              onMouseEnter={() => dispatch.setHoverKey(scope.key)}
              key={scope.key}
              style={{
                paddingLeft: 16,
                paddingRight: 16,
                boxSizing: 'border-box',
                width: '100%',
                lineHeight: 3,
                display: 'inline-block',
                color: 'black',
                ...hoverStyle(scope.key),
              }}
              onClick={() => {
                dispatch.closeDrowdown();
                nav(
                  `/organization?_limit=10&_offset=0&_sort=-createAt&showSub=true&ns=${scope.key}&ns_scope=${scope.key}&scope=${scope.key}`
                );
              }}
            >
              <Space>
                <UserOutlined />
                {scope.name}
              </Space>
            </Typography.Link>
          ))}
        </div>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="找不到该组织" />
      )}
      <Divider style={{ width: '100%', margin: 0 }} />
      <Typography.Link
        style={{
          marginTop: 16,
          paddingLeft: 16,
          paddingRight: 16,
          marginBottom: 16,
          width: '100%',
          color: 'black',
        }}
        onClick={() => {
          dispatch.closeDrowdown();
          dispatch.openModal();
        }}
      >
        <Space>
          <PlusOutlined />
          新组织
        </Space>
      </Typography.Link>
    </div>
  );

  useEffect(() => {
    eventBus.on('refreshScope', (scopeList) => {
      dispatch.initialize(scopeList);
      dispatch.setScopesList(scopeList);
    });

    return () => {
      eventBus.removeListener('refreshScope', (scopeList) => {
        dispatch.initialize(scopeList);
        dispatch.setScopesList(scopeList);
      });
    };
  }, []);

  useEffect(() => {
    if (state.successAt && initScopesList === undefined) {
      dispatch.initialize(state.result);
      dispatch.setScopesList(state.result);
    }
  }, [state]);

  return (
    <>
      <Spin spinning={!initial}></Spin>
      {!initial ? (
        <></>
      ) : (
        <Dropdown
          onOpenChange={(open, info) => {
            if (info.source === 'trigger') {
              open ? dispatch.openDrowdown() : dispatch.closeDrowdown();
            }
          }}
          open={dropdownVisible}
          dropdownRender={dropdownRender}
          trigger={['click']}
        >
          <Button type="link" style={{ color: 'black', paddingLeft: 0 }}>
            <Space>
              <UserOutlined />
              {initScopesList?.find((scope) => scope.ns === (search.scope || ROOT_NS))?.name}
              <DownOutlined />
            </Space>
          </Button>
        </Dropdown>
      )}
      {modalVisible && (
        <OrganizationScopeEditor
          onClose={() => {
            dispatch.closeModal();
            listScopes(defaultQuery).then((res) => {
              dispatch.initialize(res);
              dispatch.setScopesList(res);
            });
          }}
        />
      )}
    </>
  );
};

export default OrganizationLayoutTitle;
