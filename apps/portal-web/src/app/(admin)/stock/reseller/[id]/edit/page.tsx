import { toShortMongoId } from "@repo/ts-utils/helpers";
import { notFound } from "next/navigation";

import { getResellerById } from "@/app/(admin)/stock/reseller/action";
import { PageTitle } from "@/components/page-title/page-title";
import type { Reseller } from "@/features/reseller";
import { routes } from "@/lib/route";

import { EditReseller } from "./edit-reseller";
import { EditResellerProvider } from "./use-edit-reseller";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑经销商",
};

async function EditResellerPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  let reseller: Reseller | null = null;
  const rReseller = await getResellerById(params.id);

  if (rReseller.success && rReseller.data) {
    reseller = rReseller.data;
  } else {
    return notFound();
  }

  return (
    <div>
      <PageTitle
        breadCrumbItems={[
          {
            label: "库存管理",
            path: routes.apps.stock.reseller.index.path,
          },
          {
            label: toShortMongoId(params.id),
            path: routes.apps.stock.reseller.show.path(params.id),
          },
          {
            label: "编辑经销商",
            active: true,
          },
        ]}
        title="编辑经销商"
      />
      <div className="mt-5">
        <EditResellerProvider reseller={reseller}>
          <EditReseller />
        </EditResellerProvider>
      </div>
    </div>
  );
}

export default EditResellerPage;
