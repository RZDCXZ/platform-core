import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { listAllScopes } from "@/app/(admin)/partners/action";
import { routes } from "@/lib/route";

import { CreatePartner } from "./create-partner";
import { CreatePartnerProvider } from "./use-create-partner";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "新建 - 合作伙伴管理",
};

async function CreatePartnerPage() {
  const { data: scopes = [] } = await listAllScopes();
  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "合作伙伴管理",
            path: routes.apps.partner.index.path,
          },
          {
            label: "新建合作伙伴",
            active: true,
          },
        ],
      }}
    >
      <CreatePartnerProvider scopes={scopes}>
        <CreatePartner />
      </CreatePartnerProvider>
    </ContentContainer>
  );
}

export default CreatePartnerPage;
