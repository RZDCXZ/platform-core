"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { Plus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Tree } from "@/components/tree";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Namespace } from "@/features/namespace";
import { buildTree } from "@/features/namespace/helper";
import { usePermission } from "@/hooks/use-permission";
import { permissions, routes } from "@/lib/route";
import { cn } from "@/lib/utils";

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
    selectedNamespace,
    showDeleteNamespaceConfirmation,
  } = usePartnerProfile();
  const { scope: myScope } = myInfo;
  const [isCheck, setIsCheck] = useState<boolean>(true);
  const treeData = buildTree(namespaces).find(
    (tree) => tree.data?.ns === myScope,
  )?.children;

  const { hasPermission: canCreate } = usePermission({
    requiredPermissions:
      routes.apps.partnerProfile.namespace.create.permissions,
  });

  const { hasPermission: canView } = usePermission({
    requiredPermissions: routes.apps.partnerProfile.namespace.show.permissions,
  });

  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.partnerProfile.delete],
  });

  const handleSelectNamespace = (ns: Namespace, showSub: boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    if (showSub) {
      params.set("nsScope", ns.ns);
      params.delete("ns");
    } else {
      params.set("ns", ns.ns);
      params.delete("nsScope");
    }

    router.push(`${pathname}?${params.toString()}`);
  };

  const handleShowNamespace = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(routes.apps.partnerProfile.namespace.show.path(id));
  };

  const handleCreateNamespace = (ns: string, e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(
      `${routes.apps.partnerProfile.namespace.create.path}?parent=${ns}`,
    );
  };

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
    <div className={cn("", className)} data-cy="namespace-tree">
      <div className="h-13 border-border flex items-center justify-between border-b px-4">
        <div className="text-foreground/80 flex items-center justify-center text-lg font-medium">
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
          <Button
            className="border-border h-8 w-8 rounded-lg border"
            data-cy="ns-create-button"
            onClick={() => {
              router.push(
                `${routes.apps.partnerProfile.namespace.create.path}?parent=${myScope}`,
              );
            }}
            variant="ghost"
          >
            <Plus size={16} />
          </Button>
        </PermissionGuard>
      </div>
      <div className="h-13 border-border text-foreground/80 flex items-center gap-2 border-b px-4 text-sm">
        <Checkbox
          checked={isCheck}
          onClick={() => {
            setIsCheck((check) => !check);
          }}
        />
        <span>包含子分组成员</span>
      </div>
      <Tree
        className="p-4"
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
