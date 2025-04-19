import { AddBomDto, BomItem, ListMaterialsRequest, Material } from '@haivivi/pms-sdk-ts';
import {
  Avatar,
  Button,
  Checkbox,
  Drawer,
  Flex,
  Form,
  Input,
  InputNumber,
  List,
  message,
  Skeleton,
  Typography,
} from 'antd';
import { CheckboxChangeEvent } from 'antd/es/checkbox';
import { concat, map } from 'lodash';
import { useCallback, useEffect } from 'react';

import defaultMaterialPicture from 'src/assets/default-material.png';
import { addMaterialBomItemBatch, MaterialTypeSelect, useMaterialList } from 'src/features/material';
import { useSlice } from 'src/lib/react-slice';

const { Paragraph } = Typography;

type MaterialBomEditorProps = {
  materialId: string;
  bomList: BomItem[];
  onClose: () => void;
  onFinish?: () => void;
};

type SearchValues = {} & ListMaterialsRequest;

const defaultQuery: ListMaterialsRequest = { _limit: 20, _offset: 0, _sort: ListMaterialsRequest.Sort.CREATE_AT_DESC };
type SelectedBom = AddBomDto & {};
type State = {
  selectedBom: SelectedBom[];
  list: Material[];
  addBomLoading: boolean;
};

const initState: State = {
  selectedBom: [],
  list: [],
  addBomLoading: false,
};

const reducers = {
  setList(state: State, list: Material[]) {
    state.list = list;
  },
  pushList(state: State, list: Material[]) {
    state.list = concat(state.list, list);
  },
  resetSelectedBom(state: State) {
    state.selectedBom = [];
  },
  selecteBom(state: State, material: Material) {
    state.selectedBom = [...state.selectedBom, { materialId: material.id, quantity: 1 }];
  },
  removeBom(state: State, material: Material) {
    state.selectedBom = state.selectedBom.filter((item) => item.materialId !== material.id);
  },
  changeBomCount(state: State, bomItem: SelectedBom) {
    state.selectedBom = state.selectedBom.map((item) => (bomItem.materialId === item.materialId ? bomItem : item));
  },
  setAddBomLoading(state: State, loading: boolean) {
    state.addBomLoading = loading;
  },
};

const MaterialBomEditor = ({ onClose, materialId, bomList, onFinish }: MaterialBomEditorProps) => {
  const [{ selectedBom, list, addBomLoading }, dispatch] = useSlice(reducers, initState);
  const [form] = Form.useForm();
  const [{ result, loading, request, total }, listMaterials] = useMaterialList(defaultQuery);

  const handleSearch = (values: SearchValues) => {
    dispatch.setList([]);
    dispatch.resetSelectedBom();
    listMaterials({ ...defaultQuery, ...values });
  };

  const handleCheck = (e: CheckboxChangeEvent, material: Material) => {
    e.target.checked ? dispatch.selecteBom(material) : dispatch.removeBom(material);
  };

  const handleSubmit = useCallback(() => {
    addMaterialBomItemBatch(materialId, selectedBom)
      .then(() => {
        message.success('添加成功');
        onClose();
        onFinish?.();
      })
      .catch((err) => {
        message.error(err.message);
      })
      .finally(() => dispatch.setAddBomLoading(false));
  }, [selectedBom]);

  useEffect(() => {
    dispatch.pushList(
      result && result.length
        ? result.filter(
            (item) => item.id !== materialId && !map(bomList ? bomList : [], 'material.id').includes(item.id)
          )
        : []
    );
  }, [result, materialId, bomList]);

  return (
    <Drawer
      title="添加子物料"
      placement="right"
      open
      onClose={() => onClose()}
      destroyOnClose={true}
      width={700}
      footer={
        <Flex gap={5} justify="flex-end">
          <Button onClick={() => onClose()} disabled={addBomLoading}>
            取消
          </Button>
          <Button type="primary" disabled={!selectedBom.length} loading={addBomLoading} onClick={handleSubmit}>
            添加子物料
          </Button>
        </Flex>
      }
    >
      <Form form={form} name="search_sub_Materials" onFinish={handleSearch} disabled={addBomLoading}>
        <Flex gap={15} justify="space-between">
          <Form.Item name="type" style={{ flex: 1 }}>
            <MaterialTypeSelect placeholder="请选择物料分类" allowClear />
          </Form.Item>
          <Form.Item name="q" style={{ flex: 1 }}>
            <Input placeholder="请输入物料名或者物料号" allowClear />
          </Form.Item>
          <Form.Item shouldUpdate>
            {() => (
              <Button type="primary" htmlType="submit">
                查询
              </Button>
            )}
          </Form.Item>
        </Flex>
      </Form>
      <List
        className="Materials-list"
        loading={loading}
        itemLayout="horizontal"
        loadMore={
          loading || !list.length || list.length >= total - (bomList ? bomList.length : 0) - 1 ? null : (
            <div
              style={{
                textAlign: 'center',
                marginTop: 12,
                height: 32,
                lineHeight: '32px',
              }}
            >
              <Button onClick={() => listMaterials({ ...request, _offset: request._offset + request._limit })}>
                加载更多
              </Button>
            </div>
          )
        }
        dataSource={list}
        renderItem={(item) => (
          <List.Item
            style={{
              backgroundColor: map(selectedBom, 'materialId').includes(item.id) ? '#e6f4ff' : 'transparent',
              paddingLeft: '12px',
              paddingRight: '12px',
              alignItems: 'baseline',
            }}
          >
            <Skeleton avatar title={false} loading={loading} active>
              <Flex style={{ flexGrow: 1 }}>
                <Checkbox
                  disabled={addBomLoading}
                  checked={map(selectedBom, 'materialId').includes(item.id)}
                  onChange={(e) => handleCheck(e, item)}
                />
                <List.Item.Meta
                  style={{ alignItems: 'center', marginLeft: '10px' }}
                  avatar={<Avatar src={item.picture || defaultMaterialPicture} shape="square" size="large" />}
                  title={item.name}
                  description={
                    <div>
                      <div>物料号：{item.code}</div>
                      {item.description && (
                        <div>
                          <Paragraph type="secondary" ellipsis={{ tooltip: item.description, rows: 1 }}>
                            规格描述：{item.description}
                          </Paragraph>
                        </div>
                      )}
                    </div>
                  }
                />
              </Flex>
              {map(selectedBom, 'materialId').includes(item.id) && (
                <div>
                  <span>数量：</span>
                  <InputNumber
                    disabled={addBomLoading}
                    style={{ width: '55px' }}
                    value={selectedBom.find((_item) => _item.materialId === item.id).quantity}
                    min={1}
                    defaultValue={1}
                    onChange={(value) =>
                      dispatch.changeBomCount({
                        materialId: item.id,
                        quantity: value,
                      })
                    }
                  />
                </div>
              )}
            </Skeleton>
          </List.Item>
        )}
      />
    </Drawer>
  );
};

export default MaterialBomEditor;
