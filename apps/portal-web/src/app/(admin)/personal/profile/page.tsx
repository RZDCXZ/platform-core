import { PencilLineIcon } from "lucide-react";
import Link from "next/link";

import { getLoginUserInfo } from "@/app/action";
import defaultAvatar from "@/assets/images/avatars/default-avatar.png";
import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { UserProfile } from "./user-profile";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "个人信息 - Portal",
};

async function ProfilePage() {
  const { data: myInfo } = await getLoginUserInfo();
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "我的设置",
          path: routes.apps.personal.index.path,
        },
        {
          label: "基本信息",
          active: true,
        },
      ]}
      title={
        <div className="flex items-center justify-start gap-3">
          <span>基本信息</span>
          <Link href={routes.apps.personal.profile.edit.path}>
            <PencilLineIcon
              className="text-2xl text-[#1677FF]"
              data-cy="edit-button"
            />
          </Link>
        </div>
      }
      contentClassName="bg-transparent"
    >
      <UserProfile
        avatar={myInfo?.avatar || defaultAvatar.src}
        nickname={myInfo?.nickname || "--"}
      />
    </PageContainer>
  );
}

export default ProfilePage;
