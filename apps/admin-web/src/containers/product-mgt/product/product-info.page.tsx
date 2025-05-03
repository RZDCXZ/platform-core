import { ProductOutlined } from '@ant-design/icons';
import { Card, ColorPicker, Descriptions, message, Space, Spin, Tag } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { InfoDescriptions } from 'src/components/info-descriptions';
import { AssetContent } from 'src/features/asset';
import { toProductCapatibilityText, useProduct } from 'src/features/product';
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
    return <ErrorBoundary error={error} resourceName="产品" />;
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
          <Descriptions.Item label="产品 ID">{product?.id}</Descriptions.Item>
          <Descriptions.Item label="产品名">{product?.name}</Descriptions.Item>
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
          <Descriptions.Item label="主题颜色">
            {product.themeCssColor ? <ColorPicker defaultValue={product.themeCssColor} showText disabled /> : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="功能列表">
            {product.capatibilities && product.capatibilities.length > 0 ? (
              <Space>
                {product.capatibilities.map((capability) => (
                  <Tag key={capability}>{toProductCapatibilityText(capability)}</Tag>
                ))}
              </Space>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="聚焦图标">
            {product.media && product.media.focusIcon ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = product.media.focusIcon[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="图标">
            {product.media && product.media.icon ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = product.media.icon[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="灰色图标">
            {product.media && product.media.greyIcon ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = product.media.greyIcon[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="正面">
            {product.media && product.media.portrait ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = product.media.portrait[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="45°角">
            {product.media && product.media.portraitAlt ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = product.media.portraitAlt[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="配对">
            {product.media && product.media.pairing ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = product.media.pairing[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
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
