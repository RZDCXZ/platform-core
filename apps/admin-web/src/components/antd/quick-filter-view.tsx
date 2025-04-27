import { CloseOutlined } from '@ant-design/icons';
import { Button, Card, Flex, Popconfirm } from 'antd';
import { concat } from 'lodash';
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';

export interface FilterView {
  name: string;
  search: any;
  showKeys?: string[];
  deleteAble: boolean;
}

export interface QuickFilterViewRef {
  createView: (view: FilterView) => void;
  selectView: (index: number) => void;
  deselectView: () => void;
}

interface QuickFilterViewProps {
  onSelectView: (view: FilterView | null, index: number | null) => void;
  defaultFilterViews: FilterView[];
  defaultSelectedViewIndex?: number;
  viewStorageKey: string;
}

export const QuickFilterView = forwardRef<QuickFilterViewRef, QuickFilterViewProps>(
  ({ onSelectView, defaultFilterViews = [], defaultSelectedViewIndex, viewStorageKey }, ref) => {
    const currentViewsItem = localStorage.getItem(viewStorageKey);
    const [views, setViews] = useState<FilterView[]>(
      concat(defaultFilterViews, currentViewsItem ? JSON.parse(currentViewsItem) : [])
    );

    const [currentViewIndex, setCurrentViewIndex] = useState<number | null>(null);

    const handleCreateView = useCallback(
      (view: FilterView) => {
        const newViews = concat(views, view);
        localStorage.setItem(viewStorageKey, JSON.stringify(newViews.filter((view) => view.deleteAble)));
        setViews(newViews);
        setCurrentViewIndex(newViews.length - 1);
        onSelectView(view, newViews.length - 1);
      },
      [views, viewStorageKey, onSelectView]
    );

    const handleDeleteView = useCallback(
      (index: number) => {
        const newViews = views.filter((view, i) => i !== index);
        localStorage.setItem(viewStorageKey, JSON.stringify(newViews.filter((item) => item.deleteAble)));
        setViews(newViews);
        setCurrentViewIndex(null);
        onSelectView(null, null);
      },
      [views, viewStorageKey, onSelectView]
    );

    const handleDeseleteView = useCallback(() => {
      setCurrentViewIndex(null);
      // onSelectView(null, null);
    }, [onSelectView]);

    const handleSeleteView = useCallback(
      (index: number) => {
        setCurrentViewIndex(index);
        onSelectView(views[index], index);
      },
      [onSelectView]
    );

    useEffect(() => {
      if (defaultSelectedViewIndex !== undefined) {
        handleSeleteView(defaultSelectedViewIndex);
      }
    }, []);

    // Expose handleCreateView to parent component
    useImperativeHandle(ref, () => ({
      createView: handleCreateView,
      selectView: handleSeleteView,
      deselectView: handleDeseleteView,
    }));

    return (
      <Card>
        <Flex gap={15}>
          {views.map((view, index) => (
            <Flex
              key={index}
              gap={10}
              wrap="nowrap"
              justify="space-between"
              align="center"
              style={{
                height: '32px',
                padding: '6px 16px',
                backgroundColor: currentViewIndex === index ? '#E3F5FF' : '#EBEBEB',
                borderRadius: '16px',
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              <div
                onClick={() => {
                  currentViewIndex !== index && handleSeleteView(index);
                }}
              >
                {view.name}
              </div>
              {currentViewIndex === index && view.deleteAble && (
                <Popconfirm
                  title="是否确认删除?"
                  onConfirm={() => handleDeleteView(index)}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button style={{ padding: 0 }} size="small" type="link" icon={<CloseOutlined />} />
                </Popconfirm>
              )}
            </Flex>
          ))}
        </Flex>
      </Card>
    );
  }
);
QuickFilterView.displayName = 'QuickFilterView';
