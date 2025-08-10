import { getFigurineCardByCode } from "@/app/(admin)/sn-lookup/action";
import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { FigurineCardInfo } from "./figurine-card-info";

export default async function FigurineCardResultPage(props: {
  params: Promise<{ code: string }>;
}) {
  const params = await props.params;
  const { code } = params;

  const { data } = await getFigurineCardByCode(code);
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "信息检索",
          path: routes.apps.snLookup.index.path,
        },
        {
          label: "小塑像兑换卡检索",
          path: routes.apps.snLookup.figurineCard.index.path,
        },
        { label: `小塑像兑换卡：${code}`, active: true },
      ]}
      className="h-full"
    >
      <FigurineCardInfo data={data?.figurineCardInfo || []} />
    </PageContainer>
  );

}
