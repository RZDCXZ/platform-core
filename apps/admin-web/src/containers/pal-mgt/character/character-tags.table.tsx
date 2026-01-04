import { Tag } from "@haivivi/pal-sdk-ts";
import { Tag as AntdTag, Button, ColorPicker, Form, Input, Popconfirm, Space, Typography } from "antd";
import React, { useEffect, useRef } from "react";

import { AdTable, AdTableOnChangeOpts } from "src/components/antd/ad-table";
import { useApi } from "src/lib/react-api";
import { useSlice } from "src/lib/react-slice";
import { pal } from "src/services";

interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
  editing: boolean;
  dataIndex: string;
  title: any;
  record: Tag;
  index: number;
  children: React.ReactNode;
}

interface TagsEditTableProps {
  loading: boolean;
  total: number;
  offset: number;
  limit: number;
  dataSource: Tag[];
  onRefresh?: () => void;
  onChange?: (opt: AdTableOnChangeOpts) => void;
}

interface State {
  data: Tag[];
  isAdd: boolean;
  editingKey: string;
  operateKey: string;
  total: number;
}

const reducers = {
  setData(state: State, data: Tag[]) {
    state.data = data;
  },
  setEditingKey(state: State, key: string) {
    state.editingKey = key;
  },
  setTotal(state: State, total: number) {
    state.total = total;
  },
  setOperateKey(state: State, key: string) {
    state.operateKey = key;
  },
  setAddState(state: State, isAdd: boolean) {
    state.isAdd = isAdd;
  },
};

const validator = [
  {
    required: true,
    message: `请输入标签名称`,
  },
];

const EditableCell: React.FC<EditableCellProps> = ({ editing, dataIndex, title, record, index, children, ...rest }) => {
  const form = Form.useFormInstance();
  return (
    <td {...rest}>
      {editing ? (
        <Form.Item name={dataIndex} style={{ margin: 0 }} rules={dataIndex === "name" ? validator : []}>
          {dataIndex === "name" ? (
            <Input />
          ) : (
            <ColorPicker
              format="hex"
              showText
              disabledAlpha
              onChangeComplete={(color) => {
                form.setFieldValue("color", color.toHexString());
              }}
            />
          )}
        </Form.Item>
      ) : (
        children
      )}
    </td>
  );
};

const TagsEditTable: React.FC<TagsEditTableProps> = (props: TagsEditTableProps) => {
  const saveRef = useRef(null);
  const addRef = useRef(null);
  const [form] = Form.useForm();
  const initState: State = {
    data: props.dataSource,
    editingKey: "",
    operateKey: "",
    total: props.total,
    isAdd: false,
  };
  const [deleteState, deleteTag] = useApi(pal.deleteTag);
  const [updateState, updateTag] = useApi(pal.updateTag);
  const [createState, createTag] = useApi(pal.createTag);
  const loading = deleteState.loading || updateState.loading || createState.loading || props.loading;
  const [state, dispatch] = useSlice(reducers, initState);
  const stateRef = useRef(state);
  const isEditing = (record: Tag) => record.id === state.editingKey;
  const isShowOperation = (record: Tag) => record.id === state.operateKey;
  const edit = (record) => {
    form.setFieldsValue({ name: "", color: "", ...record });
    dispatch.setEditingKey(record.id);
  };
  const handleCancel = (ref) => {
    if (ref.isAdd) {
      let data = [...ref.data];
      data.shift();
      dispatch.setData(data);
      dispatch.setAddState(false);
      dispatch.setTotal(ref.total - 1);
    }
    form.setFieldsValue({ name: "", color: "#000000" });
    dispatch.setEditingKey("");
  };

  const handleClickOutside = (event) => {
    if (saveRef.current && !saveRef.current.contains(event.target)) {
      if (addRef.current?.contains(event.target) || stateRef.current.operateKey === stateRef.current.editingKey) return;
      handleCancel(stateRef.current);
    }
  };

  const handleSave = async (id) => {
    try {
      const row = (await form.validateFields()) as Tag;
      const body = {
        name: row.name,
        color: row.color,
      };
      if (state.isAdd) {
        await createTag({ body });
      } else {
        const tag = {
          tagId: id,
          body,
        };
        await updateTag(tag);
      }
      dispatch.setAddState(false);
      form.setFieldsValue({ name: "", color: "#000000" });
      dispatch.setEditingKey("");
      props.onRefresh();
    } catch (error) {
      console.log(error);
    }
  };

  const handleAdd = () => {
    if (state.isAdd) return;
    dispatch.setAddState(true);
    const total = state.total + 1;
    dispatch.setTotal(total);
    const id = Date.now().toString();
    dispatch.setEditingKey(id);
    form.setFieldsValue({ name: "", color: "#000000" });
    const newData: Tag = {
      name: "",
      color: "#000000",
      id,
    };
    dispatch.setData([newData, ...state.data]);
  };

  const handleDelete = async (id) => {
    try {
      await deleteTag({ tagId: id });
      await props.onRefresh();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    dispatch.setData(props.dataSource);
    dispatch.setTotal(props.total);
  }, [props.dataSource]);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const columns = [
    {
      title: "标签名称",
      dataIndex: "name",
      editable: true,
      width: "30%",
    },
    {
      title: "颜色",
      dataIndex: "color",
      editable: true,
      width: "25%",
      render: (text) => (
        <Space align="center">
          <div style={{ width: "20px", height: "20px", backgroundColor: text, border: "1px black solid" }}></div>
          {text.toUpperCase()}
        </Space>
      ),
    },
    {
      title: "效果",
      width: "30%",
      render: (_, record) => <AntdTag color={record.color}>{record.name}</AntdTag>,
    },
    {
      render: (_, record) => {
        const editable = isEditing(record);
        const showOperation = isShowOperation(record);
        if (editable) {
          return (
            <span>
              <Typography.Link ref={saveRef} onClick={() => handleSave(record.id)} style={{ marginRight: 8 }}>
                保存
              </Typography.Link>
              <Typography.Link
                onClick={() => {
                  handleCancel(stateRef.current);
                }}
              >
                取消
              </Typography.Link>
            </span>
          );
        }
        if (showOperation) {
          return (
            <span>
              <Typography.Link
                disabled={state.editingKey !== ""}
                onClick={() => edit(record)}
                style={{ marginRight: 8 }}
              >
                编辑
              </Typography.Link>
              <Popconfirm
                title="删除标签"
                description="确认删除标签?"
                okText="确定"
                cancelText="取消"
                onConfirm={() => {
                  handleDelete(record.id);
                }}
              >
                <Typography.Link
                  style={state.editingKey !== "" ? { color: "#bbb" } : { color: "red" }}
                  disabled={state.editingKey !== ""}
                >
                  删除
                </Typography.Link>
              </Popconfirm>
            </span>
          );
        } else {
          return <></>;
        }
      },
    },
  ];

  const mergedColumns = columns.map((col) => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record: Tag) => ({
        record,
        dataIndex: col.dataIndex,
        title: col.title,
        editing: isEditing(record),
      }),
    };
  });
  return (
    <Form form={form} component={false}>
      <AdTable
        columns={mergedColumns}
        extraTools={
          <Button type="primary" ref={addRef} onClick={handleAdd}>
            新建
          </Button>
        }
        loading={loading}
        components={{
          body: {
            cell: EditableCell,
          },
        }}
        dataSource={state.data}
        pagination={{
          total: state.total,
          current: props.offset / props.limit + 1,
          pageSize: props.limit,
        }}
        onRow={(record) => {
          return {
            onMouseEnter: (event) => {
              dispatch.setOperateKey(record.id);
            },
          };
        }}
        onChange={props.onChange}
        onRefresh={props.onRefresh}
      />
    </Form>
  );
};

export default TagsEditTable;
