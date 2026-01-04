import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getMyInfo } from "@/features/auth";
import { routes } from "@/lib/route";

import { EditUserProfile } from "./edit-user-profile";
import { EditUserProfileProvider } from "./use-edit-user-profile";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "个人信息 - Portal",
};

async function EditProfilePage() {
  const myInfo = await getMyInfo();

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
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
        ],
      }}
    >
      <EditUserProfileProvider myInfo={myInfo}>
        <EditUserProfile />
      </EditUserProfileProvider>
    </ContentContainer>
  );
}

export default EditProfilePage;
