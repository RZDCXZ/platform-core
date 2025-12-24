import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getMyInfo } from "@/features/auth";
import { routes } from "@/lib/route";

import { CreateNamespace } from "./create-namesapce";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "新建部门",
};

async function CreateNamespacePage(props: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const searchParams = await props.searchParams;
  if (!searchParams.parent) {
    return notFound();
  }
  const myInfo = await getMyInfo();
  if (!myInfo) {
    return notFound();
  }

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "我的企业",
            path: routes.apps.partnerProfile.info.path,
          },
          {
            label: "用户管理",
            path: routes.apps.partnerProfile.user.view.path,
          },
          {
            label: "新建",
            active: true,
          },
        ],
      }}
    >
      <CreateNamespace parent={searchParams.parent} />
    </ContentContainer>
  );
}

export default CreateNamespacePage;
