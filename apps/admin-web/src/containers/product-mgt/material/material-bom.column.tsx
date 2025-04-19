import { BomItem, Material } from '@haivivi/pms-sdk-ts';
import { Button, Flex, Image, InputNumber, Popconfirm, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import defaultPicture from 'src/assets/default-material.png';
import { AdColumnsType } from 'src/components/antd/ad-table';

interface QuantityCellProps {
  onUpdateQuantity: (quantity: number, bomItemMid: string) => void;
  record: BomItem;
}

const QuantityCell: React.FC<QuantityCellProps> = ({ onUpdateQuantity, record }) => {
  const [editing, setEditing] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(record.quantity);
  const inputRef = useRef(null);

  const toggleEdit = () => {
    setEditing(!editing);
  };

  const save = async () => {
    toggleEdit();
    onUpdateQuantity(quantity, record.material.id);
  };

  useEffect(() => {
    if (editing) {
      inputRef.current!.focus();
    }
  }, [editing]);

  if (editing) {
    return (
      <InputNumber
        ref={inputRef}
        min={1}
        onChange={(val) => setQuantity(val)}
        defaultValue={quantity}
        onPressEnter={save}
        onBlur={save}
      />
    );
  }
  return (
    <div className="editable-cell-value-wrap" style={{ paddingRight: 24 }} onClick={toggleEdit}>
      {quantity}
    </div>
  );
};

export const getMaterialBomColumns = ({
  onRemove,
  onUpdateQuantity,
}: {
  onRemove: (bomItem: BomItem) => void;
  onUpdateQuantity: (quantity: number, bomItemMid: string) => void;
}): AdColumnsType<BomItem> => [
  {
    title: '图片',
    dataIndex: 'material',
    render: (value: Material) => (
      <Flex wrap="nowrap" align="center" gap="small">
        <Image
          className="fit-contain"
          preview={false}
          width={30}
          height={30}
          src={value.picture || defaultPicture}
          alt={value.name}
        />
      </Flex>
    ),
  },
  {
    title: '物料名',
    dataIndex: 'material',
    render: (value: Material) => <Link to={`/product-mgt/materials/${value.id}/bom`}>{value.name}</Link>,
  },
  {
    title: '物料号',
    dataIndex: 'material',
    compute: (value: Material) => value.code,
  },
  {
    title: '规格描述',
    dataIndex: 'material',
    render: (value: Material) => (
      <Typography.Paragraph
        className="multi-line-text"
        style={{ maxWidth: '350px', marginBottom: 0 }}
        ellipsis={{ rows: 2, tooltip: true }}
      >
        {value.description}
      </Typography.Paragraph>
    ),
  },
  {
    title: '数量',
    dataIndex: 'quantity',
    render: (val, record) => <QuantityCell record={record} onUpdateQuantity={onUpdateQuantity} />,
  },
  {
    title: '操作',
    render: (record) => (
      <Popconfirm title="你确定要删除这个子物料吗？" onConfirm={() => onRemove(record)}>
        <Button type="link" danger style={{ padding: 0 }}>
          移除
        </Button>
      </Popconfirm>
    ),
  },
];

export const getMaterialBomExportColumns = (): AdColumnsType<any> => [
  {
    title: '物料号',
    dataIndex: 'code',
  },
  {
    title: '物料名',
    dataIndex: 'name',
  },
  {
    title: '分类',
    dataIndex: 'type',
  },
  {
    title: '物料图片',
    dataIndex: 'picture',
  },
  {
    title: '规格描述',
    dataIndex: 'description',
  },
  {
    title: '数量',
    dataIndex: 'quantity',
  },
];
