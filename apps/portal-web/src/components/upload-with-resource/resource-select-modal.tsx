"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  listPresetResourceLabelByPartner,
  listResourceByPartner,
} from "@/app/(admin)/action";
import { FilePreview } from "@/components/file-preview";
import { ControlledInput } from "@/components/forms/input";
import { LoadingOverlay } from "@/components/loading";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Resource } from "@/features/resource";
import type { PresetLabelKey, ResourceLabel } from "@/features/resource-label";

import { type MediaAssetResourceType } from "./media-assets-edit-cell";

export type ResourceSelectType =
  | "image/"
  | "video/"
  | "audio/"
  | "text/"
  | "other"
  | "application/"
  | "riv/";

const resourceTypes: { label: string; value: ResourceSelectType }[] = [
  {
    label: "图片",
    value: "image/",
  },
  {
    label: "视频",
    value: "video/",
  },
  {
    label: "音频",
    value: "audio/",
  },
  {
    label: "文本",
    value: "application/",
  },
  {
    label: "其他",
    value: "other",
  },
  {
    label: "动画",
    value: "riv/",
  },
];

export function ResourceSelectModal({
  open,
  onSelcted,
  onClose,
  allowedTypes,
  presetLabelKeys = [],
  currentType,
}: {
  open: boolean;
  onClose?: () => void;
  onSelcted: ((url: string) => void) | undefined;
  allowedTypes?: ResourceSelectType[]; // ✅ 使用约束类型
  presetLabelKeys?: PresetLabelKey[];
  currentType?: MediaAssetResourceType;
}) {
  const modalRef = useRef<HTMLDialogElement | null>(null);
  const [labels, setLabels] = useState<ResourceLabel[]>([]);
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [keywords, setKeywords] = useState<string>("");
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [previewingId, setPreviewingId] = useState<string | null>(null);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitializedRef = useRef<boolean>(false);
  const availableTypes = useMemo(
    () =>
      allowedTypes
        ? resourceTypes.filter((t) => allowedTypes.includes(t.value))
        : resourceTypes,
    [allowedTypes],
  );

  // 当可用类型改变时，默认选中所有类型
  useEffect(() => {
    setSelectedTypes(availableTypes.map((type) => type.value));
  }, [availableTypes]);

  useEffect(() => {
    if (!presetLabelKeys.length) {
      // 没有预设标签时，直接标记初始化完成
      isInitializedRef.current = true;
      return;
    }
    setLoading(true);
    listPresetResourceLabelByPartner(presetLabelKeys)
      .then((res) => {
        const _labels = res.data ?? [];
        setLabels(_labels);
        setSelectedLabelIds(_labels.map((_label) => _label.id));
        // 标记初始化完成，触发首次资源加载
        isInitializedRef.current = true;
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [presetLabelKeys]);

  useEffect(() => {
    if (open) {
      modalRef.current?.showModal();
    } else {
      modalRef.current?.close();
      // 关闭时重置初始化状态
      isInitializedRef.current = false;
    }
  }, [open]);

  useEffect(() => {
    // 只有在初始化完成后才加载资源
    if (!isInitializedRef.current) return;
    setLoading(true);
    let typesToFilter =
      selectedTypes.length > 0
        ? selectedTypes
        : availableTypes.map((item) => item.value);
    switch (currentType) {
      case "gif":
        typesToFilter = ["image/gif"];
        break;
      case "image":
        typesToFilter = ["image/"];
        break;
      case "riv":
        typesToFilter = ["application/rive"];
        break;
      case "mp4":
        typesToFilter = ["video/"];
        break;
      default:
        break;
    }
    let contentTypeStart: string[] | undefined;
    let contentTypeNotStart: string[] | undefined;
    if (typesToFilter[0] === "other") {
      // 只查other类型
      contentTypeStart = undefined;
      contentTypeNotStart = availableTypes
        .filter((item) => item.value !== "other")
        .map((item) => item.value);
    } else {
      contentTypeStart = typesToFilter;
      // image类型时排除gif,mp4,riv
      if (currentType === "image") {
        contentTypeNotStart = ["image/gif", "video/", "application/rive"];
      }
    }
    listResourceByPartner({
      limit: 1000,
      labelIds: selectedLabelIds.length > 0 ? selectedLabelIds : undefined,
      contentTypeStart,
      contentTypeNotStart,
      nameLike: keywords || undefined,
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
  }, [selectedLabelIds, selectedTypes, keywords, availableTypes, currentType]);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>请选择资源</DialogTitle>
        </DialogHeader>
        <LoadingOverlay
          className="w-full"
          isLoading={loading}
          overlayClassName="bg-white/50!"
        >
          <div className="flex items-start justify-start overflow-x-auto">
            <div className="w-1/4 shrink-0 space-y-8">
              <div className="font-bold">筛选</div>
              <div>
                <div className="border-l-primary mb-2 border-l-2 pl-2">
                  按文件类型筛选
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableTypes.map(({ label, value }) => (
                    <Badge
                      className="cursor-pointer"
                      variant={
                        selectedTypes.includes(value) ? "default" : "outline"
                      }
                      key={label}
                      onClick={() => {
                        if (selectedTypes.includes(value)) {
                          setSelectedTypes((prev) =>
                            prev.filter((item) => item !== value),
                          );
                        } else {
                          setSelectedTypes((prev) => [...prev, value]);
                        }
                      }}
                    >
                      {label}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <div className="border-l-primary mb-2 border-l-2 pl-2">
                  常用标签
                </div>
                <div className="flex flex-wrap gap-2">
                  {labels.map(({ id, name }) => (
                    <Badge
                      className="cursor-pointer"
                      variant={
                        selectedLabelIds.includes(id) ? "default" : "outline"
                      }
                      key={id}
                      onClick={() => {
                        if (selectedLabelIds.includes(id)) {
                          setSelectedLabelIds((prev) =>
                            prev.filter((item) => item !== id),
                          );
                        } else {
                          setSelectedLabelIds((prev) => [...prev, id]);
                        }
                      }}
                    >
                      {name}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <div className="border-l-primary mb-2 border-l-2 pl-2">
                  文本筛选
                </div>
                <div>
                  <ControlledInput
                    classNames={{
                      input: "text-sm",
                    }}
                    onChange={(e) => {
                      setKeywords(e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setKeywords(e.currentTarget.value);
                      }
                    }}
                    placeholder="请输入资源名称"
                    allowClear
                    value={keywords}
                  />
                </div>
              </div>
            </div>
            <Separator
              className="mx-4 min-h-[330px] shrink-0"
              orientation="vertical"
            />
            <div className="grow">
              <div className="mb-8 flex items-end justify-start gap-2">
                <div className="font-bold">资源</div>
                <div className="text-sm text-gray-500">单击预览，双击确认</div>
              </div>
              <div className="flex flex-wrap gap-2">
                {resources.map((item) => (
                  <TooltipProvider key={item.id}>
                    <Tooltip>
                      <TooltipTrigger>
                        <FilePreview
                          className="hover:border-primary! h-16! w-16! hover:border! cursor-pointer"
                          controllPreview
                          file={item.url || ""}
                          onClick={() => {
                            if (clickTimeoutRef.current) return;
                            const timeout = setTimeout(() => {
                              setPreviewingId(item.id);
                              clickTimeoutRef.current = null;
                            }, 200);
                            clickTimeoutRef.current = timeout;
                          }}
                          onClosePreview={() => {
                            setTimeout(() => {
                              setPreviewingId(null);
                              if (clickTimeoutRef.current) {
                                clearTimeout(clickTimeoutRef.current);
                                clickTimeoutRef.current = null;
                              }
                            }, 0);
                          }}
                          onDoubleClick={() => {
                            if (clickTimeoutRef.current) {
                              clearTimeout(clickTimeoutRef.current);
                              clickTimeoutRef.current = null;
                            }
                            modalRef.current?.close();
                            onSelcted?.(item.url || "");
                          }}
                          showPreview={previewingId === item.id}
                          thumbnailClassName="w-full h-full object-cover"
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{item.name}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ))}
              </div>
            </div>
          </div>
        </LoadingOverlay>
      </DialogContent>
    </Dialog>
  );
}
