import { InfoDetail } from "@/app/(admin)/partner-profile/info/info-detail";
import { getPartnerInfo } from "@/app/(admin)/partner-profile/user-mgt/action";
import { getLoginUserInfo } from "@/app/action";
import { PageContainer } from "@/components/page-container";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "基础信息 - Portal",
};

export default async function PartnerProfileInfoPage() {
  const { data: user = {} as User } = await getLoginUserInfo();
  const { data: result } = await getPartnerInfo(user.scope);

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "我的企业",
          path: routes.apps.partnerProfile.info.path,
        },
        {
          label: "基础信息",
          active: true,
        },
      ]}
    >
      <InfoDetail info={result} />
    </PageContainer>
  );
}
