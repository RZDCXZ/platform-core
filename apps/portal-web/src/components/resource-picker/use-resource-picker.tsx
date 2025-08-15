"use client";

import { copyToClipboard } from "@repo/ts-utils/helpers";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  listPresetResourceLabelByPartner,
  listResourceByPartner,
} from "@/app/(admin)/action";
import { Resource } from "@/features/resource";
import { ResourceLabel } from "@/features/resource-label";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { ResourcePickerProps, ResourceSelectType } from ".";

function computeContentType(allowedTypes?: ResourceSelectType[]) {
  if (!allowedTypes)
    return { contentTypeStart: undefined, contentTypeNotStart: undefined };
  let contentTypeStart: string[] = [];
  let contentTypeNotStart: string[] | undefined = undefined;

  for (const type of allowedTypes) {
    if (type === "audio") contentTypeStart.push("audio/");
    if (type === "image") contentTypeStart.push("image/");
    if (type === "gif") contentTypeStart.push("image/gif");
    if (type === "mp4") contentTypeStart.push("video/");
    if (type === "riv") contentTypeStart.push("application/rive");
  }
  if (allowedTypes.includes("image") && !allowedTypes.includes("gif"))
    contentTypeNotStart = ["image/gif"];
  if (allowedTypes.includes("image") && allowedTypes.includes("gif"))
    contentTypeStart = contentTypeStart.filter((type) => type !== "image/gif");
  return { contentTypeStart, contentTypeNotStart };
}

const useHook = ({
  allowedTypes,
  currentType,
  presetLabelKeys = [],
  open,
  onClose,
  onSelcted,
}: ResourcePickerProps) => {
  const modalRef = useRef<HTMLDialogElement | null>(null);
  const [labels, setLabels] = useState<ResourceLabel[]>([]);
  const [selectedLabelId, setSelectedLabelId] = useState<string | undefined>(
    undefined,
  );
  const [keywords, setKeywords] = useState<string>("");
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [labelLoading, setLabelLoading] = useState<boolean>(false);
  const [selectResource, setSelectResource] = useState<Resource | undefined>(
    undefined,
  );

  const baseSearch = (labelId?: string, keywords?: string) => {
    setLoading(true);
    const { contentTypeNotStart, contentTypeStart } =
      computeContentType(allowedTypes);

    listResourceByPartner({
      limit: 1000,
      contentTypeNotStart,
      contentTypeStart,
      ...(labelId && { labelIds: [labelId] }),
      ...(keywords && { nameLike: keywords }),
    })
      .then((res) => {
        setResources(res.data ?? []);
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    setLabelLoading(true);
    setLoading(true);
    listPresetResourceLabelByPartner(presetLabelKeys)
      .then((res) => {
        const _labels = res.data ?? [];
        setLabels(_labels);
        if (presetLabelKeys.length) {
          const labelId = _labels[0].id;
          setSelectedLabelId(labelId);
          baseSearch(labelId, keywords);
        } else {
          baseSearch(selectedLabelId, keywords);
        }
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        setLabelLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intended
  }, [presetLabelKeys]);

  useEffect(() => {
    if (open) {
      modalRef.current?.showModal();
    } else {
      modalRef.current?.close();
    }
  }, [open]);

  const handleResourcePickerSearch = async () => {
    if (loading) return;
    setSelectResource(undefined);
    try {
      await baseSearch(selectedLabelId, keywords);
    } catch (error) {
      toast.error("获取资源数据失败");
    }
  };

  const handleChangeLabel = async (labelId?: string) => {
    setSelectedLabelId(labelId);
    setSelectResource(undefined);
    baseSearch(labelId, keywords);
  };

  // 复制资源链接
  const handleCopyResourceLink = (link: string) => {
    copyToClipboard(link);
    toast.success("链接已复制到剪贴板");
  };

  return {
    labels,
    setLabels,
    resources,
    setResources,
    selectedLabelId,
    setSelectedLabelId,
    keywords,
    setKeywords,
    loading,
    setLoading,
    selectResource,
    setSelectResource,
    handleResourcePickerSearch,
    allowedTypes,
    currentType,
    presetLabelKeys,
    open,
    onClose,
    onSelcted,
    modalRef,
    labelLoading,
    handleCopyResourceLink,
    handleChangeLabel,
  };
};

const [useResourcePicker, ResourcePickerProvider] =
  createHookedContext(useHook);

export { ResourcePickerProvider, useResourcePicker };
