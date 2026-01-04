import { PresetPrompt } from "@haivivi/pal-sdk-ts";
import { Avatar, Button, Card, message, Typography } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType, AdTable, AdTableOnChangeOpts } from "src/components/antd/ad-table";
import ChangeDisplayOrderModal from "src/components/change-display-order-modal";
import { useApi } from "src/lib/react-api";
import { useSlice } from "src/lib/react-slice";
import { ApiError, pal } from "src/services";

interface PromptTableProps {
  loading: boolean;
  total: number;
  offset: number;
  limit: number;
  dataSource: PresetPrompt[];
  onRefresh?: () => void;
  onChange?: (opt: AdTableOnChangeOpts) => void;
  add?: () => void;
  search?: any; // 搜索内容
}

interface State {
  operateKey: string;
  // 修改displayOrder的记录
  changeDisplayOrderRecord?: string;
}

const reducers = {
  setOperateKey(state: State, key: string) {
    state.operateKey = key;
  },
  setChangeDisplayOrderRecord: (state: State, record: string) => {
    state.changeDisplayOrderRecord = record;
  },
};

const PresetPromptTable: React.FC<PromptTableProps> = (props) => {
  const initState: State = {
    operateKey: "",
  };
  const [state, dispatch] = useSlice(reducers, initState);
  const loading = props.loading;
  const [, updatePrompt] = useApi(pal.updatePresetPrompt, {
    onSuccess: () => {
      message.success("排序修改成功");
      props.onRefresh && props.onRefresh();
      dispatch.setChangeDisplayOrderRecord(undefined);
    },
    onFailure: (err: ApiError) => {
      console.error(err);
      message.error("排序修改失败");
    },
  });

  const promptColumns: AdColumnsType<PresetPrompt> = [
    {
      title: "提示词 ID",
      dataIndex: "id",
      render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
    },
    {
      title: "图标",
      dataIndex: "icon",
      render: (value) => <Card.Meta avatar={<Avatar src={value} alt={value} />} />,
    },
    {
      title: "提示词标题",
      dataIndex: "title",
      render: (_, record) => (
        <Typography.Text style={{ maxWidth: "350px", marginBottom: 0 }}>{record.title}</Typography.Text>
      ),
    },
    {
      title: "提示词内容",
      dataIndex: "prompt",
      render: (value) => (
        <Typography.Paragraph
          className="multi-line-text"
          style={{ maxWidth: "350px", marginBottom: 0 }}
          ellipsis={{ rows: 3, tooltip: true }}
        >
          {value}
        </Typography.Paragraph>
      ),
    },
    {
      title: "排序",
      dataIndex: "displayOrder",
      sorter: true,
      render: (val, record) => (
        <Button
          type="link"
          style={{ padding: 0 }}
          onClick={() => {
            dispatch.setChangeDisplayOrderRecord(record.id);
          }}
        >
          {val}
        </Button>
      ),
      defaultSortOrder: props.search?._sort?.includes("displayOrder")
        ? props.search._sort === "-displayOrder"
          ? "descend"
          : "ascend"
        : null,
    },
  ];
  return (
    <>
      <AdTable
        columns={promptColumns}
        extraTools={
          <Button type="primary" onClick={props.add}>
            新建
          </Button>
        }
        loading={loading}
        dataSource={props.dataSource}
        pagination={{
          total: props.total,
          current: props.offset / props.limit + 1,
          pageSize: props.limit,
        }}
        onRow={(record) => {
          return {
            onMouseEnter: () => {
              dispatch.setOperateKey(record.id);
            },
          };
        }}
        onChange={props.onChange}
        onRefresh={() => {
          props.onRefresh();
        }}
      />
      {state.changeDisplayOrderRecord && (
        <ChangeDisplayOrderModal
          onClose={() => {
            dispatch.setChangeDisplayOrderRecord(undefined);
          }}
          onOk={(order) => {
            updatePrompt({
              presetPromptId: state.changeDisplayOrderRecord,
              body: {
                displayOrder: order,
              },
            });
          }}
        />
      )}
    </>
  );
};

export default PresetPromptTable;
