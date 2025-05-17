import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { UpdatePassword } from "./update-password";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "修改密码 - Portal",
};

function UpdatePasswordPage() {
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "我的设置",
          path: routes.apps.personal.index.path,
        },
        {
          label: "修改密码",
          active: true,
        },
      ]}
      title="修改密码"
    >
      <UpdatePassword />
    </PageContainer>
  );
}

export default UpdatePasswordPage;
