import { PencilLine } from "@repo/ui/icons";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getNamespaceByIdOrNs } from "@/app/(admin)/partner-profile/user-mgt/action";
import { PageTitle } from "@/components/page-title/page-title";
import { PermissionGuard } from "@/components/permission-guard";
import type { Namespace } from "@/features/namespace";
import { routes } from "@/lib/route";

import { NamesapceDetail } from "./namespace-detail";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "部门详情 - Portal",
};

async function NamespaceDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  let namespace: Namespace | null = null;
  const rNamespace = await getNamespaceByIdOrNs(params.id);

  if (rNamespace.success && rNamespace.data) {
    namespace = rNamespace.data;
  } else {
    notFound();
  }

  return (
    <>
      <PageTitle
        breadCrumbItems={[
          {
            label: "我的企业",
            active: true,
          },
          {
            label: "用户管理",
            path: routes.apps.partnerProfile.user.view.path,
          },
          {
            label: "部门详情",
            active: true,
          },
        ]}
        title={
          <div className="flex items-center justify-start gap-2">
            <div>部门：{namespace.name}</div>
            <PermissionGuard
              requiredPermissions={
                routes.apps.partnerProfile.namespace.edit.permissions
              }
            >
              <Link
                href={routes.apps.partnerProfile.namespace.edit.path(params.id)}
              >
                <PencilLine className="text-2xl text-[#1677FF]" />
              </Link>
            </PermissionGuard>
          </div>
        }
      />
      <div className="mt-5">
        <NamesapceDetail namespace={namespace} />
      </div>
    </>
  );
}

export default NamespaceDetailPage;
