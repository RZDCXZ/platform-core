"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import type { SortingState } from "@/components/data-table";
import { useAuthContext } from "@/contexts/auth";
import type { MyInfo } from "@/features/auth";
import type { Namespace } from "@/features/namespace";
import type { User } from "@/features/user";
import { generateQueryString, sortingStateToString } from "@/helpers/search";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes, checkPermission } from "@/lib/route";

import { deleteNamespaceById, deleteUserById } from "./action";

interface HookProp {
  users: User[];
  namespaces: Namespace[];
  filterNs: string;
  myInfo: MyInfo;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  users,
  namespaces,
  filterNs,
  myInfo,
  total,
  pageSize,
  pageIndex,
  sorting,
}: HookProp) => {
  const toaster = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const {
    state: { user },
  } = useAuthContext();
  const selectedNamespace = useMemo(
    () => namespaces.find(({ ns }) => ns === filterNs),
    [filterNs, namespaces],
  );

  // 处理分页变化
  const handlePageChange = (index: number, size: number) => {
    const currentNs = searchParams.get("ns") || undefined;
    const currentNsScope = searchParams.get("nsScope") || undefined;
    const currentShowSub = searchParams.get("showSub") || undefined;
    const queryString = generateQueryString({
      ns: currentNs,
      nsScope: currentNsScope,
      showSub: currentShowSub,
      pageIndex: index,
      pageSize: size,
      sort: sorting,
    });
    router.push(`${pathname}?${queryString}`);
  };

  // 处理排序变化
  const handleSortChange = (sortingState: SortingState) => {
    const currentNs = searchParams.get("ns") || undefined;
    const currentNsScope = searchParams.get("nsScope") || undefined;
    const currentShowSub = searchParams.get("showSub") || undefined;
    const queryString = generateQueryString({
      ns: currentNs,
      nsScope: currentNsScope,
      showSub: currentShowSub,
      pageIndex: 0,
      pageSize,
      sort: sortingStateToString(sortingState),
    });
    router.push(`${pathname}?${queryString}`);
  };

  const [userToBeDelete, setUserToBeDelete] = useState<User>();

  const [namespaceToBeDelete, setNamespaceToBeDelete] = useState<Namespace>();

  const [canCreate, canView, canDelete] = useMemo(
    () => [
      checkPermission({
        requiredPermissions:
          routes.apps.partnerProfile.namespace.create.permissions,
        userPermissions: user?.permissions || [],
      }),
      checkPermission({
        requiredPermissions:
          routes.apps.partnerProfile.namespace.show.permissions,
        userPermissions: user?.permissions || [],
      }),
      checkPermission({
        requiredPermissions: [permissions.partnerProfile.delete],
        userPermissions: user?.permissions || [],
      }),
    ],
    [user?.permissions],
  );

  const showDeleteUserConfirmation = (id?: User["id"]) => {
    if (id) {
      setUserToBeDelete(users.find(({ id: cId }) => cId === id));
    } else {
      setUserToBeDelete(undefined);
    }
  };

  const handleDeleteUser = async () => {
    if (userToBeDelete) {
      const response = await deleteUserById(userToBeDelete.id);
      if (response.success) {
        showDeleteUserConfirmation();
        toaster.success("用户删除成功");
      }
    }
  };

  const showDeleteNamespaceConfirmation = (id?: Namespace["id"]) => {
    if (users.length > 0) {
      toaster.error("请将该分组下用户移出后再次尝试删除");
      return;
    }
    if (id) {
      setNamespaceToBeDelete(namespaces.find(({ id: cId }) => cId === id));
    } else {
      setNamespaceToBeDelete(undefined);
    }
  };

  const handleDeleteNamespace = async () => {
    if (namespaceToBeDelete) {
      const response = await deleteNamespaceById(namespaceToBeDelete.id);
      if (response.success) {
        if (selectedNamespace?.id === namespaceToBeDelete.id) {
          const params = new URLSearchParams(searchParams.toString());
          params.delete("ns");
          router.push(`${pathname}?${params.toString()}`);
        }
        showDeleteNamespaceConfirmation();
        toaster.success("分组删除成功");
      }
    }
  };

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

  return {
    myInfo,
    users,
    userToBeDelete,
    showDeleteUserConfirmation,
    handleDeleteUser,
    namespaces,
    namespaceToBeDelete,
    showDeleteNamespaceConfirmation,
    handleDeleteNamespace,
    handleSelectNamespace,
    selectedNamespace,
    handleShowNamespace,
    handleCreateNamespace,
    canCreate,
    canDelete,
    canView,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
  };
};

const [usePartnerProfile, PartnerProfileProvider] =
  createHookedContext(useHook);
export { usePartnerProfile, PartnerProfileProvider };
