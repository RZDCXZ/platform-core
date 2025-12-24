import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { settings } from "@/config";
import { getShopList } from "@/features/website-content/service";
import { Shop } from "@/features/website-content/types";
import { routes } from "@/lib/route";

import { ShopForm } from "./shop-form";
import { ShopProvider } from "./use-shop";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - Shop 链接 - Portal",
};

export default async function Page() {
  // 获取所有语言的数据列表
  const list = await getShopList();
  const wwwEndpoint = settings.www.endpoint;

  // 直接从 list 构建数据对象
  const data = list.reduce(
    (acc, shop) => {
      // 如果当前语言没有数据，或者新数据是 DRAFT 状态，则设置/覆盖
      if (!acc[shop.langCode] || shop.status === "DRAFT") {
        acc[shop.langCode] = shop;
      }
      return acc;
    },
    {} as Record<string, Shop>,
  );

  return (
    <ShopProvider data={data} wwwEndpoint={wwwEndpoint}>
      <ContentContainer
        className="overflow-hidden"
        pageTitle={{
          breadCrumbItems: [
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "Shop 链接",
              active: true,
            },
          ],
        }}
      >
        <ShopForm />
      </ContentContainer>
    </ShopProvider>
  );
}
