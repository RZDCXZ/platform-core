import { BomItem, Material } from '@haivivi/pms-sdk-ts';
import { Flex, Image, Typography } from 'antd';
import { Link } from 'react-router-dom';

import defaultPicture from 'src/assets/default-material.png';
import { AdColumnsType } from 'src/components/antd/ad-table';
import { materialTypeTextList, toMaterialTypeText, toMaterialTypeValue } from 'src/features/material';

export const getMaterialColumns = (): AdColumnsType<Material> => [
  {
    title: '物料id',
    dataIndex: 'id',
    render: (value) => <Link to={`info/${value}`}>{value.slice(-6)}</Link>,
  },
  {
    title: '物料名',
    dataIndex: 'name',
    fixed: 'left',
    render: (name, Material) => (
      <Flex wrap="nowrap" align="center" gap="small">
        <Image
          preview={false}
          className="fit-contain"
          width={30}
          height={30}
          src={Material.picture || defaultPicture}
          alt={name}
        />
        {name}
      </Flex>
    ),
    rules: [{ required: true, type: 'string', message: '物料名不能为空' }],
  },
  {
    title: '物料号',
    dataIndex: 'code',
    rules: [{ required: true, type: 'string', message: '物料号不能为空' }],
  },
  {
    title: '分类',
    dataIndex: 'type',
    compute: toMaterialTypeText,
    rules: [{ required: true, type: 'enum', enum: materialTypeTextList, message: '请填写正确的物料分类' }],
    import: toMaterialTypeValue,
  },
  {
    title: '规格描述',
    dataIndex: 'description',
    render: (description) => (
      <Typography.Paragraph
        className="multi-line-text"
        style={{ maxWidth: '350px', marginBottom: 0 }}
        ellipsis={{ rows: 2, tooltip: true }}
      >
        {description}
      </Typography.Paragraph>
    ),
  },
  {
    title: '子物料',
    dataIndex: 'bom',
    render: (bom: BomItem[]) => (
      <Typography.Paragraph style={{ maxWidth: '350px', marginBottom: 0 }} ellipsis={{ rows: 2, tooltip: true }}>
        {bom.map((item) => `${item.material.name} x ${item.quantity}`).join(', ')}
      </Typography.Paragraph>
    ),
  },
];

export const getMaterialExportColumns = (): AdColumnsType<Material> => [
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
    compute: toMaterialTypeText,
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
    title: '子物料',
    dataIndex: 'bom',
    compute: (bom: BomItem[]) => bom.map((item) => `${item.material.name} x ${item.quantity}`).join(', '),
  },
];
