import { PenLine } from "lucide-react";
import Link from "next/link";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import defaultAvatar from "@/assets/images/avatars/default-avatar.png";
import { getMyInfo } from "@/features/auth";
import { routes } from "@/lib/route";

import { UserProfile } from "./user-profile";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "个人信息 - Portal",
};

async function ProfilePage() {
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
            label: "基本信息",
            active: true,
          },
        ],
        title: (
          <div className="flex items-center justify-start gap-3">
            <span>基本信息</span>
            <Link href={routes.apps.personal.profile.edit.path}>
              <PenLine
                className="text-primary text-2xl"
                data-cy="edit-button"
              />
            </Link>
          </div>
        ),
      }}
    >
      <UserProfile
        avatar={myInfo?.avatar || defaultAvatar.src}
        nickname={myInfo?.nickname || "--"}
      />
    </ContentContainer>
  );
}

export default ProfilePage;
