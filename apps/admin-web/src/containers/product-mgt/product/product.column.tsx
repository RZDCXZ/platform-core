import { Product } from '@haivivi/pms-sdk-ts';
import { Flex, Image } from 'antd';
import { Link } from 'react-router-dom';

import defaultPicture from 'src/assets/no-image.png';
import { AdColumnsType } from 'src/components/antd/ad-table';

export const getProductColumns: AdColumnsType<Product> = [
  {
    title: '产品id',
    dataIndex: 'id',
    render: (value) => <Link to={`info/${value}`}>{value.slice(-6)}</Link>,
  },
  {
    title: '产品名',
    dataIndex: 'name',
    fixed: 'left',
    render: (name, Product) => (
      <Flex wrap="nowrap" align="center" gap="small">
        <Image
          className="fit-contain"
          preview={false}
          width={30}
          height={30}
          src={Product.picture || defaultPicture}
          alt={name}
        />
        <div style={{ whiteSpace: 'nowrap' }}>{name}</div>
      </Flex>
    ),
  },
  {
    title: 'SPU',
    dataIndex: 'spu',
    ellipsis: true,
  },
  {
    title: 'SKU',
    dataIndex: 'sku',
    width: '15%',
    ellipsis: true,
  },
  {
    title: '物料号',
    dataIndex: 'code',
    width: '15%',
    ellipsis: true,
  },
  {
    title: '型号',
    dataIndex: 'model',
    width: '15%',
    ellipsis: true,
  },
  {
    title: '条形编码',
    dataIndex: 'barcode',
    width: '15%',
    ellipsis: true,
  },
];
