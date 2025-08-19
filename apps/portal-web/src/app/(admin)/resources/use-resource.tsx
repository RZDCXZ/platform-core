"use client";

import { copyToClipboard } from "@repo/ts-utils/helpers";
import { useMemo, useState } from "react";

import { type Resource } from "@/features/resource/types";
import type { ResourceLabel } from "@/features/resource-label";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";
import { useToast } from "@/hooks/use-toast";

import {

  searchResourceSchema,

} from "./schema";

import type {
  SearchResourceSchemaType,

} from "./schema";

interface HookProp {
  resource: Resource[];
  labels: ResourceLabel[];
  partnerId: string;
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  initialLabelId?: string;
}

const useHook = ({
  resource,
  labels,
  pageSize,
  pageIndex,
  sorting,
  total,
  partnerId,
  initialLabelId
}: HookProp) => {
  const toaster = useToast();

  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [resourceDetail, setResourceDetail] = useState<Resource | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [resourceToEdit, setResourceToEdit] = useState<Resource | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [resourceToBeDelete, setResourceToBeDelete] = useState<Resource>();
  // 资源检索
  const resourceLabelOptions = useMemo(
    () =>
      labels
        .filter((item) => item.id)
        .map((label) => ({
          label: label.name,
          value: label.id,
          color: label.color,
        })),
    [labels],
  );
  const searchList = useSearchList<SearchResourceSchemaType>({
    defaultValues: {
      name: "",
      labelIds: [],
      contentTypeStart: "",
      contentTypeNotStart: "",
    },
    schema: searchResourceSchema,
    pageSize,
    pageIndex,
    sorting,
  });
  // 资源编辑
  const showResourceEdit = (resource: Resource) => {
    setResourceToEdit(resource);
    setShowEditDialog(true);
  };
  // 资源删除
  const showDeleteResourceConfirmation = (id?: Resource["id"]) => {
    if (id) {
      setResourceToBeDelete(resource.find(({ id: cId }) => cId === id));
    } else {
      setResourceToBeDelete(undefined);
    }
  };
  // 资源详情
  const showResourceDetail = (resource: Resource) => {
    setResourceDetail(resource);
    setShowDetailDialog(true);
  };
  const hideResourceDetail = () => {
    setResourceDetail(null);
    setShowDetailDialog(false);
  };

  // 复制资源链接
  const handleCopyResourceLink = (link: string) => {
    if (link) {
      copyToClipboard(link);
      toaster.success("链接已复制到剪贴板");
    } else {
      toaster.error("资源链接不存在");
    }
  };

  return {
    ...searchList,
    total,
    pageIndex,
    pageSize,
    sorting,
    resourceLabelOptions,
    resource,
    showCreateModal,
    setShowCreateModal,
    resourceDetail,
    showResourceDetail,
    hideResourceDetail,
    showDetailDialog,
    setShowDetailDialog,
    initialLabelId,
    handleCopyResourceLink,
    // 编辑相关
    resourceToEdit,
    showResourceEdit,
    showEditDialog,
    resourceToBeDelete,
    partnerId,
    showDeleteResourceConfirmation,
    setResourceToEdit,
    setShowEditDialog

  };
};

const [useResource, ResourceProvider] = createHookedContext(useHook);
export { useResource, ResourceProvider };
