"use client";

import type { CardsInfo } from "@/app/(admin)/sn-lookup/action";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import { FilePreview } from "@/components/file-preview";

import { ContentCard } from "./content.card";

function ProductCard({
  productInfo,
}: {
  productInfo: CardsInfo["productInfo"] | undefined;
}) {
  const { device, product } = productInfo || {};

  return (
    <ContentCard>
      <Description>
        <DescriptionTitle title="商品信息" />
        {productInfo ? (
          <DescriptionContent>
            <DescriptionItem label="制造商">
              {device?.mfr?.mfrName || "--"}
            </DescriptionItem>
            <DescriptionItem label="销售渠道">
              {device?.seller?.sellerName || "--"}
            </DescriptionItem>
            <DescriptionItem label="系列/型号">
              {device?.series?.seriesName || "--"}
            </DescriptionItem>
            <DescriptionItem label="SKU编码">
              {device?.sku || "--"}
            </DescriptionItem>
            <DescriptionItem label="图片">
              {product?.picture ? (
                <FilePreview file={product.picture} thumbnailClassName="w-20" />
              ) : (
                "--"
              )}
            </DescriptionItem>
          </DescriptionContent>
        ) : (
          <div className="flex min-h-40 items-center justify-center">
            无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { ProductCard };
