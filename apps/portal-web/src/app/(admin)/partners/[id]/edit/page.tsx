import { notFound } from "next/navigation";

import {
  getPartnerById,
  listAllNamespaces,
  listAllProducts,
  listAllScopes,
  getPartnerResourcePolicies,
} from "@/app/(admin)/partners/action";
import { PageTitle } from "@/components/page-title/page-title";
import { settings } from "@/config";
import type { Partner } from "@/features/partner";
import { routes } from "@/lib/route";

import { EditPartner } from "./edit-partner";
import { EditPartnerProvider } from "./use-edit-partner";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑合作伙伴",
};

async function EditPartnerPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  let partner: Partner | null = null;
  const rPartner = await getPartnerById(params.id);

  if (rPartner.success && rPartner.data) {
    partner = rPartner.data;
  } else {
    notFound();
  }

  const roles = settings.roles
    .split(",")
    .filter((role) => role.startsWith("pt:"));
  const { data: scopes = [] } = await listAllScopes();
  const { data: namespaces = [] } = await listAllNamespaces();
  const { data: products = [] } = await listAllProducts();
  const { data: selectedProducts = [] } = await getPartnerResourcePolicies(
    params.id,
  );

  return (
    <div>
      <PageTitle
        breadCrumbItems={[
          {
            label: "合作伙伴管理",
            path: routes.apps.partner.index.path,
          },
          {
            label: partner.name,
            path: routes.apps.partner.show.path(params.id),
          },
          {
            label: "编辑合作伙伴",
            active: true,
          },
        ]}
        title="编辑合作伙伴"
      />
      <div className="mt-6">
        <EditPartnerProvider
          namespaces={namespaces}
          partner={partner}
          products={products}
          roles={roles}
          scopes={scopes}
          selectedProducts={selectedProducts}
        >
          <EditPartner />
        </EditPartnerProvider>
      </div>
    </div>
  );
}

export default EditPartnerPage;
