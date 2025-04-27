import { HolderOutlined } from '@ant-design/icons';
import { DndContext, DragEndEvent } from '@dnd-kit/core';
import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FaqItem, FaqSection } from '@haivivi/pms-sdk-ts';
import { Button, ConfigProvider, Table, TableColumnsType } from 'antd';
import React, { useContext, useEffect, useMemo } from 'react';

import { useSuppportContext } from '../support-page';

export interface FaqData extends FaqSection {
  key: string;
  items: FaqItemData[];
}

export interface FaqItemData extends FaqItem {
  key: string;
}

interface RowContextProps {
  setActivatorNodeRef?: (element: HTMLElement | null) => void;
  listeners?: SyntheticListenerMap;
}

const RowContext = React.createContext<RowContextProps>({});

const DragHandle: React.FC = () => {
  const { setActivatorNodeRef, listeners } = useContext(RowContext);
  return (
    <Button
      type="text"
      size="small"
      icon={<HolderOutlined />}
      style={{ cursor: 'move' }}
      ref={setActivatorNodeRef}
      {...listeners}
    />
  );
};

const columns = (onSelect: (record: FaqData) => void): TableColumnsType<FaqData> => [
  { key: 'sort', align: 'center', width: 40, render: () => <DragHandle /> },
  {
    dataIndex: 'title',
    align: 'left',
    width: 1000,
    render: (value, record) => (
      <div
        style={{
          cursor: 'pointer',
          paddingTop: 9,
          paddingBottom: 9,
          overflow: 'hidden',
        }}
        onClick={() => {
          onSelect(record);
        }}
      >
        {value}
      </div>
    ),
  },
];

interface RowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  'data-row-key': string;
}

const Row: React.FC<RowProps> = (props) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: props['data-row-key'],
  });

  const style: React.CSSProperties = {
    ...props.style,
    transform: CSS.Translate.toString(transform),
    transition,

    ...(isDragging ? { position: 'relative', zIndex: 100 } : {}),
  };

  const contextValue = useMemo<RowContextProps>(
    () => ({ setActivatorNodeRef, listeners }),
    [setActivatorNodeRef, listeners]
  );

  return (
    <RowContext.Provider value={contextValue}>
      <tr {...props} ref={setNodeRef} style={style} {...attributes} />
    </RowContext.Provider>
  );
};

const FaqTitle = () => {
  const { fetchState, currentLang, faqData, selectedKey, supportPageActions } = useSuppportContext();

  useEffect(() => {
    supportPageActions.setSelectedKey('');
  }, [currentLang]);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (active?.id && over?.id && active.id !== over.id) {
      supportPageActions.updateFaqData((data) => {
        const activeIndex = data.findIndex((record) => record.key === active?.id);
        const overIndex = data.findIndex((record) => record.key === over?.id);
        return arrayMove(data, activeIndex, overIndex);
      });
    }
  };

  return (
    <DndContext modifiers={[restrictToVerticalAxis]} onDragEnd={handleDragEnd}>
      <SortableContext items={faqData.map((row) => row.key)} strategy={verticalListSortingStrategy}>
        <ConfigProvider
          theme={{
            components: {
              Table: {
                borderColor: 'transparent',
                rowHoverBg: 'rgba(230, 247, 255, 1)',
                cellPaddingBlock: 0,
                cellPaddingInline: 0,
                selectionColumnWidth: 0,
              },
            },
          }}
        >
          <Table
            components={{ body: { row: Row } }}
            columns={columns((record) => {
              supportPageActions.setSelectedKey(record.key);
            })}
            dataSource={faqData}
            showHeader={false}
            pagination={false}
            loading={fetchState.loading}
            rowSelection={{
              type: 'radio',
              renderCell: () => <></>,
              columnWidth: 0,
              fixed: false,
              selectedRowKeys: selectedKey ? [selectedKey] : [],
              preserveSelectedRowKeys: false,
            }}
          />
        </ConfigProvider>
      </SortableContext>
    </DndContext>
  );
};

export default FaqTitle;
