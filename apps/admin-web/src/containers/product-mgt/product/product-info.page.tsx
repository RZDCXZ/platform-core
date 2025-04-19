import { ProductOutlined } from '@ant-design/icons';
import { Card, Descriptions, message, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { InfoDescriptions } from 'src/components/info-descriptions';
import { useProduct } from 'src/features/product';
import { ymdhms } from 'src/lib/lang/time';
import { pms } from 'src/services';

const ProductInfoPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [{ result: product, fetched, error }] = useProduct(id);

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="商品" />;
  }

  const handleDelete = (id: string) => {
    pms.deleteProduct({ productId: id }).then(() => {
      message.success('删除成功');
      navigate('/product-mgt/products');
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/product-mgt/products/edit/${id}`,
      label: '编辑',
      disabled: !Boolean(id),
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  return (
    <PageBox>
      <DetailLayout
        style={{ padding: '0 24px 24px 0' }}
        icon={<ProductOutlined />}
        title={{
          content: product.name,
        }}
        time={{
          createAt: product.createAt && ymdhms(product.createAt),
          updateAt: product.updateAt && ymdhms(product.updateAt),
        }}
        operators={operators}
      />

      <div style={{ marginTop: 24 }} />

      <Card title="基本信息">
        <InfoDescriptions column={1}>
          <Descriptions.Item label="商品 ID">{product?.id}</Descriptions.Item>
          <Descriptions.Item label="商品名">{product?.name}</Descriptions.Item>
          <Descriptions.Item label="SPU"> {product?.spu}</Descriptions.Item>
          <Descriptions.Item label="SKU"> {product?.sku}</Descriptions.Item>
          <Descriptions.Item label="物料号"> {product?.code}</Descriptions.Item>
          <Descriptions.Item label="型号"> {product?.model}</Descriptions.Item>
          <Descriptions.Item label="条形编码"> {product?.barcode}</Descriptions.Item>
          <Descriptions.Item label="图片">
            {product?.picture && (
              <img className="fit-contain" src={product.picture} alt="product" width={128} height={128} />
            )}
          </Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default ProductInfoPage;
