import { PlusOutlined } from '@ant-design/icons';
import { Button, Col, Flex } from 'antd';
import React from 'react';

// eslint-disable-next-line import/order
import { useSuppportContext } from '../support-page';
import FaqTitle from './faq-title';
import SupportTitleEditor from './support-title-editor';

const FaqTitleList: React.FC = () => {
  const { editorActions } = useSuppportContext();

  return (
    <>
      <Col span={4} style={{ borderRight: '1px rgba(0,0,0,0.15) solid', overflow: 'hidden' }}>
        <Flex vertical justify="start" align="center" style={{ paddingTop: 24 }}>
          <Button
            type="dashed"
            style={{ marginBottom: 24 }}
            onClick={() => {
              editorActions.openTitleEditor({ isEdit: false });
            }}
          >
            <PlusOutlined />
            添加分类
          </Button>
          <FaqTitle />
          <div style={{ height: 24 }}></div>
        </Flex>
      </Col>

      <SupportTitleEditor />
    </>
  );
};

export default FaqTitleList;
