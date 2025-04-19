import { PlusOutlined } from '@ant-design/icons';
import { DndContext, DragEndEvent } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Button, Col, Flex, Popconfirm } from 'antd';
import React, { useEffect, useState } from 'react';

// eslint-disable-next-line import/order
import { useSuppportContext } from '../support-page';
import FaqItem from './faq-item';
import { FaqData } from './faq-title';

const FaqItemList: React.FC = () => {
  const { editorActions, faqData, selectedKey, supportPageActions, getCounter } = useSuppportContext();
  const [selectedRow, setSelectedRow] = useState<FaqData | null>(null);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (active?.id && over?.id && active.id !== over.id) {
      const activeId = Number(active.id) - 1;
      const overId = Number(over.id) - 1;
      supportPageActions.updateFaqData((data) => {
        const selectedRow = data.find((row) => row.key === selectedKey);
        selectedRow.items = arrayMove(selectedRow.items, activeId, overId);
        return data;
      });
    }
  };

  useEffect(() => {
    setSelectedRow(faqData.find((row) => row.key === selectedKey) || null);
  }, [selectedKey, faqData]);

  return (
    <Col span={20}>
      <div style={{ padding: 24, width: '100%' }}>
        <Flex justify="start" align="center" style={{ marginBottom: 24, height: 32 }}>
          <div
            style={{
              fontWeight: 'bold',
              maxWidth: 128,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: 16,
            }}
          >
            {selectedRow?.title || '基本信息'}
          </div>
          <Button
            type="link"
            disabled={!selectedRow}
            onClick={() => {
              editorActions.openTitleEditor({ isEdit: true });
            }}
          >
            重命名
          </Button>
          <Popconfirm
            title="是否确认删除此分类?"
            okText="确 定"
            cancelText="取 消"
            onConfirm={() => {
              supportPageActions.updateFaqData((data) => data.filter((data) => data.key !== selectedKey));
            }}
          >
            <Button
              type="link"
              danger
              style={{ padding: 0, marginRight: 32 }}
              disabled={selectedRow?.items.length !== 0}
            >
              删除
            </Button>
          </Popconfirm>

          <Button
            type="dashed"
            style={{ paddingLeft: 42, paddingRight: 42 }}
            disabled={!selectedRow}
            onClick={() => {
              supportPageActions.updateFaqData((data) => {
                const selectedRow = data.find((row) => row.key === selectedKey);
                selectedRow.items.push({
                  question: '点击输入问题文本…',
                  answer: '点击输入回答文本…',
                  key: getCounter(),
                });
                return data;
              });
            }}
          >
            <PlusOutlined />
            添加FAQ
          </Button>
        </Flex>
        <div style={{ width: '100%' }}>
          <DndContext modifiers={[restrictToVerticalAxis]} onDragEnd={handleDragEnd}>
            <SortableContext
              items={selectedRow?.items.map((_, index) => index + 1) || []}
              strategy={verticalListSortingStrategy}
            >
              {selectedRow?.items.map((item, index) => (
                <FaqItem
                  id={index + 1}
                  key={item.key}
                  qa={item}
                  onValueChange={(item, index) => {
                    supportPageActions.updateFaqData((data) => {
                      const selectedRow = data.find((row) => row.key === selectedKey);
                      selectedRow.items[index] = item;
                      return data;
                    });
                  }}
                  onQaDelete={(index) => {
                    supportPageActions.updateFaqData((data) => {
                      const selectedRow = data.find((row) => row.key === selectedKey);
                      selectedRow.items = selectedRow.items.filter((_, i) => i !== index);
                      return data;
                    });
                  }}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      </div>
    </Col>
  );
};

export default FaqItemList;
