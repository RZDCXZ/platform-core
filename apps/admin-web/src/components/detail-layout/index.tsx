import { DownOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Avatar, Button, Descriptions, Dropdown, Popconfirm, Space, Typography } from 'antd';
import { ItemType } from 'antd/es/menu/hooks/useItems';
import { isEmpty } from 'lodash';
import React, { ReactNode, type JSX } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import styled, { CSSProperties } from 'styled-components';

import { Nav } from '../nav';

export interface LinkProps {
  url?: string;
  label?: string;
  disabled?: boolean;
}

export interface OperatorProps extends LinkProps {
  customOp?: ReactNode;
}

export interface DeleteOperatorProps {
  func?: any;
  disabled?: boolean;
  isDeleted?: boolean;
}

interface DetailLayoutProps {
  children?: ReactNode;
  menuItems?: ItemType[];
  title: {
    label?: string;
    content?: string;
  };
  icon?: JSX.Element;
  time?: {
    createAt: string;
    updateAt: string;
    deleteAt?: string;
  };
  linkTitle?: string;
  links?: LinkProps[];
  operatorTitle?: string;
  operators?: OperatorProps[];
  context?: any;
  menuNavReplace?: boolean;
  style?: CSSProperties;
}

export const DeleteOperator = ({ func, disabled = false, isDeleted = false }: DeleteOperatorProps) => (
  <Popconfirm title={isDeleted ? '是否确认恢复删除' : '是否确认删除'} onConfirm={func} okText="确定" cancelText="取消">
    {/*eslint-disable-next-line jsx-a11y/anchor-is-valid*/}
    <a
      style={disabled ? { color: '#bfbfbf' } : { color: 'red' }}
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
    >
      {isDeleted ? '恢复删除' : '删除'}
    </a>
  </Popconfirm>
);

const DetailLayout: React.FC<DetailLayoutProps> = (props) => {
  const navigate = useNavigate();

  const {
    menuItems,
    icon,
    title,
    time,
    linkTitle,
    links = [],
    operatorTitle,
    operators = [],
    context,
    style,
    children,
  } = props;

  const renderDescription = () => {
    if (!time) {
      return null;
    }

    return (
      <Descriptions
        labelStyle={{ color: 'rgba(0,0,0,0.45)', marginRight: 4 }}
        contentStyle={{ color: 'rgba(0,0,0,0.88)' }}
        size="small"
      >
        {time?.createAt && <Descriptions.Item label="创建时间">{time?.createAt}</Descriptions.Item>}
        {time?.updateAt && <Descriptions.Item label="更新时间">{time?.updateAt}</Descriptions.Item>}
        {time?.deleteAt && <Descriptions.Item label="删除时间">{time?.deleteAt}</Descriptions.Item>}
      </Descriptions>
    );
  };

  const renderLinks = () => {
    const items: MenuProps['items'] = links?.map((link, index) => ({
      key: index,
      label: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={() => {
            navigate(link.url);
          }}
        >
          {link.label}
        </a>
      ),
      disabled: link?.disabled || false,
    }));

    return (
      <Dropdown menu={{ items }}>
        <Button>
          <Space>
            {linkTitle || '链接'}
            <DownOutlined />
          </Space>
        </Button>
      </Dropdown>
    );
  };

  const renderOperatorss = () => {
    const items: MenuProps['items'] = operators?.map((operator, index) => ({
      key: index,
      label: operator.customOp ? (
        operator.customOp
      ) : (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={() => {
            navigate(operator.url);
          }}
        >
          {operator.label}
        </a>
      ),
      disabled: operator?.disabled || false,
    }));

    return (
      <Dropdown menu={{ items }}>
        <Button type="primary">
          <Space>
            {operatorTitle || '操作'}
            <DownOutlined />
          </Space>
        </Button>
      </Dropdown>
    );
  };

  return (
    <>
      <HeaderNavBox>
        <div className="header-box" style={style}>
          <Space align="start">
            {icon && (
              <Avatar
                style={{
                  backgroundColor: '#01bafb',
                  marginRight: 4,
                }}
                size={28}
                icon={icon}
              />
            )}
            <Space direction="vertical" align="start" style={{ maxWidth: 800 }}>
              <Typography.Text
                strong
                style={{
                  fontSize: 20,
                }}
              >
                {title.label}
                {title.label && title.content && ': '}
                {title.content}
              </Typography.Text>
              {renderDescription()}
            </Space>
          </Space>

          <Space size="large">
            {!isEmpty(links) && renderLinks()}
            {!isEmpty(operators) && renderOperatorss()}
          </Space>
        </div>
        {children}
        {menuItems && (
          <Nav
            mode="horizontal"
            items={menuItems}
            style={{ border: 'none', marginLeft: -16 }}
            navreplace={props.menuNavReplace}
          />
        )}
      </HeaderNavBox>
      <div style={{ marginTop: 24 }} />
      {context && <Outlet context={context} />}
    </>
  );
};

export default DetailLayout;

const HeaderNavBox = styled.div`
  margin: -24px -24px 0 -24px;
  padding: 24px 24px 0 24px;
  background-color: white;
  .header-box {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    background: white;
  }
`;
