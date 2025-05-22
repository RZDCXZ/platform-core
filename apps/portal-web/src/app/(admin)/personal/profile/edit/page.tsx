import { getLoginUserInfo } from "@/app/action";
import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { EditUserProfile } from "./edit-user-profile";
import { EditUserProfileProvider } from "./use-edit-user-profile";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "个人信息 - Portal",
};

async function EditProfilePage() {
  const { data: myInfo } = await getLoginUserInfo();

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "我的设置",
          path: routes.apps.personal.index.path,
        },
        {
          label: "个人信息",
          path: routes.apps.personal.profile.index.path,
        },
        {
          label: "编辑",
          active: true,
        },
      ]}
      title="编辑个人信息"
      contentClassName="bg-transparent"
    >
      <EditUserProfileProvider myInfo={myInfo}>
        <EditUserProfile />
      </EditUserProfileProvider>
    </PageContainer>
  );
}

export default EditProfilePage;
