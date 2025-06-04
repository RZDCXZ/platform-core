"use client";

import { PackageOpen } from "lucide-react";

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
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title="商品信息"
        />
        {productInfo ? (
          <DescriptionContent className="flex h-[600px] flex-col gap-6 p-5">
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
                <FilePreview
                  className="w-30 h-30"
                  file={product.picture}
                  thumbnailClassName="w-30 h-30"
                />
              ) : (
                "--"
              )}
            </DescriptionItem>
          </DescriptionContent>
        ) : (
          <div className="text-foreground/60 gap-4.5 min-h-50 flex flex-col items-center justify-center">
            <PackageOpen size={24} />
            暂无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { ProductCard };
