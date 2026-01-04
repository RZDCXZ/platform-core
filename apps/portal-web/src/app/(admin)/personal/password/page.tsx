import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { routes } from "@/lib/route";

import { UpdatePassword } from "./update-password";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "修改密码 - Portal",
};

function UpdatePasswordPage() {
  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "我的设置",
            path: routes.apps.personal.index.path,
          },
          {
            label: "修改密码",
            active: true,
          },
        ],
      }}
    >
      <UpdatePassword />
    </ContentContainer>
  );
}

export default UpdatePasswordPage;
