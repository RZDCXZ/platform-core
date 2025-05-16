"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { Checkbox } from "@repo/ui/checkbox";
import { cn } from "@repo/ui/helpers";
import { CirclePlus } from "@repo/ui/icons";
import { Tree } from "@repo/ui/tree";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
    <div className={cn("space-y-2 pt-5", className)} data-cy="namespace-tree">
      <div className="absolute left-5 top-10 h-6 w-[200px] text-[24px] font-semibold leading-6">
        <Tooltip>
          <TooltipTrigger>
            <div
              className="w-full cursor-pointer overflow-hidden text-ellipsis"
              onClick={handleClickTitle}
            >
              {myScope}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{myScope}</p>
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="h-6" />
      <PermissionGuard
        requiredPermissions={
          routes.apps.partnerProfile.namespace.create.permissions
        }
      >
        <div
          className="flex cursor-pointer items-center gap-x-2 text-[14px] leading-6"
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
      <div className="flex items-center gap-x-2 text-[14px] leading-6">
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
