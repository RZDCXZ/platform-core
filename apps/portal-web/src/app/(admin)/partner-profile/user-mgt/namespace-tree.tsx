"use client";

import { useEffect, useState } from "react";

import { lodash } from "@repo/ts-utils/lodash";
import { Checkbox } from "@repo/ui/checkbox";
import { cn } from "@repo/ui/helpers";
import { CirclePlus } from "@repo/ui/icons";
import { Tooltip } from "@repo/ui/tooltip";
import { Tree } from "@repo/ui/tree";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { PermissionGuard } from "@/components/permission-guard";
import type { Namespace } from "@/features/namespace";
import { buildTree } from "@/features/namespace/helper";
import { routes } from "@/lib/route";

import { usePartnerProfile } from "./use-partner-profile";

interface NamespaceTreeProps {
  className?: string;
}

function NamespaceTree({ className }: NamespaceTreeProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const {
    myInfo,
    namespaces,
    handleSelectNamespace,
    selectedNamespace,
    showDeleteNamespaceConfirmation,
    handleShowNamespace,
    handleCreateNamespace,
    canCreate,
    canDelete,
    canView,
  } = usePartnerProfile();
  const { scope: myScope } = myInfo;
  const [isCheck, setIsCheck] = useState<boolean>(true);
  const treeData = buildTree(namespaces).find(
    (tree) => tree.data?.ns === myScope,
  )?.children;

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const ns = searchParams.get("ns") || searchParams.get("nsScope");
    if (isCheck) {
      params.set("nsScope", ns ?? myScope);
      params.delete("ns");
      params.set("showSub", "true");
    } else {
      params.set("ns", ns ?? myScope);
      params.delete("nsScope");
      params.set("showSub", "false");
    }
    router.push(`${pathname}?${params.toString()}`);
  }, [isCheck, myScope, pathname, router, searchParams]);

  const handleClickTitle = () => {
    const paramString = isCheck
      ? `nsScope=${myScope}&showSub=true`
      : `ns=${myScope}&showSub=false`;
    router.push(`${pathname}?${paramString}`);
  };

  return (
    <div className={cn("pt-5 space-y-2", className)} data-cy="namespace-tree">
      <div className="font-semibold text-[24px] leading-6 w-[200px] h-6 absolute top-10 left-5">
        <Tooltip className="w-full h-full" message={myScope} position="top">
          <div
            className="w-full overflow-hidden text-ellipsis cursor-pointer"
            onClick={handleClickTitle}
          >
            {myScope}
          </div>
        </Tooltip>
      </div>
      <div className="h-6" />
      <PermissionGuard
        requiredPermissions={
          routes.apps.partnerProfile.namespace.create.permissions
        }
      >
        <div
          className="flex text-[14px] leading-6 gap-x-2 items-center cursor-pointer"
          data-cy="ns-create-button"
          onClick={() => {
            router.push(
              `${routes.apps.partnerProfile.namespace.create.path}?parent=${myScope}`,
            );
          }}
        >
          <CirclePlus size={16} />
          <span>新建部门</span>
        </div>
      </PermissionGuard>
      <div className="flex text-[14px] leading-6 gap-x-2 items-center">
        <Checkbox
          checked={isCheck}
          onClick={() => {
            setIsCheck((check) => !check);
          }}
          size="sm"
        />
        <span>包含子分组成员</span>
      </div>
      <Tree
        canCreate={canCreate}
        canDelete={canDelete}
        canView={canView}
        data={treeData || []}
        onCreateChildNode={(node, e: React.MouseEvent) => {
          handleCreateNamespace((node.data as Namespace).ns, e);
        }}
        onDeleteNode={(node) => {
          showDeleteNamespaceConfirmation((node.data as Namespace).id);
        }}
        onSelectNode={(nodes) => {
          if (!lodash.isArray(nodes)) {
            handleSelectNamespace(nodes.data as Namespace, isCheck);
          }
        }}
        onViewNode={(node, e: React.MouseEvent) => {
          handleShowNamespace((node.data as Namespace).id, e);
        }}
        selectedNode={selectedNamespace?.id}
      />
    </div>
  );
}

export { NamespaceTree };
