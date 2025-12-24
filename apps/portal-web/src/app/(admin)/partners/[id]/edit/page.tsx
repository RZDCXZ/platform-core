import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import {
  getPartnerById,
  listAllNamespaces,
  listAllProducts,
  listAllScopes,
  getPartnerResourcePolicies,
} from "@/app/(admin)/partners/action";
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
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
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
        ],
      }}
    >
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
    </ContentContainer>
  );
}

export default EditPartnerPage;
