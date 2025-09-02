"use client";

import { ymdhms } from "@repo/ts-utils/time";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { DirectFilePreview } from "@/components/file-preview";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Resource } from "@/features/resource/types";

interface ResourceDetailDialogProps {
  resource: Resource | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function ResourceDetailDialog({
  resource,
  open,
  onOpenChange,
}: ResourceDetailDialogProps) {
  if (!resource) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card text-foreground/85 flex h-[448px] w-[724px] !max-w-none flex-col gap-0 overflow-hidden p-0">
        {/* 标题栏 */}
        <DialogHeader className="h-13 border-border/40 flex justify-center border-b px-5 py-4">
          <DialogTitle className="truncate text-sm" title={resource.name}>
            资源：{resource.name}
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="p-0">
          {/* 主要内容区域 */}
          <div className="flex h-full flex-1 gap-6 p-5">
            {/* 左侧：资源信息 */}
            <div className="flex-1 border-r pr-6">
              <Description>
                <DescriptionContent className="gap-7">
                  <DescriptionItem label="资源ID">
                    <div className="break-all text-sm">{resource.id}</div>
                  </DescriptionItem>

                  <DescriptionItem label="资源Key">
                    <div className="break-all text-sm">
                      {resource.key || "--"}
                    </div>
                  </DescriptionItem>

                  <DescriptionItem label="文件类型">
                    <div className="text-sm">{resource.contentType || "--"}</div>
                  </DescriptionItem>

                  <DescriptionItem label="创建时间">
                    <div className="text-sm">
                      {ymdhms(resource.createAt ?? "--")}
                    </div>
                  </DescriptionItem>

                  <DescriptionItem label="更新时间">
                    <div className="text-sm">
                      {ymdhms(resource.updateAt ?? "--")}
                    </div>
                  </DescriptionItem>
                </DescriptionContent>
              </Description>
            </div>
            {/* 右侧：文件预览和标签 */}
            <div className="flex flex-1 flex-col">
              <div className="mb-4 flex-1 overflow-hidden">
                {resource.url ? (
                  <DirectFilePreview
                    file={resource.url}
                    objectFit="contain"
                    audioClassName="pt-4"
                    mediaOptions={{
                      ratio: "16:9",
                      controls: [
                        "play",
                        "progress",
                        "current-time",
                        "volume",
                        "mute",
                      ],
                    }}
                  />
                ) : (
                  <div className="flex items-center justify-center">
                    <span className="text-sm">暂无预览</span>
                  </div>
                )}
              </div>

              {/* 标签区域 */}
              <Description>
                <DescriptionContent>
                  <DescriptionItem label="标签">
                    <div className="flex flex-wrap gap-2">
                      {resource.labels?.length ? (
                        resource.labels.map((label, index) => (
                          <Badge
                            key={`label-${index}`}
                            style={{
                              color: label.color,
                              backgroundColor: `${label.color}1A`,
                            }}
                            className="whitespace-normal break-words"
                          >
                            {label.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm">--</span>
                      )}
                    </div>
                  </DescriptionItem>
                </DescriptionContent>
              </Description>
            </div>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

export { ResourceDetailDialog };
