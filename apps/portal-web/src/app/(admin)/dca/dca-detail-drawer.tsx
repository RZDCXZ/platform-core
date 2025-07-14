"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "@repo/ts-utils/dayjs";
import { msToParts } from "@repo/ts-utils/helpers";
import {
  CircleChevronLeft,
  CircleChevronRight,
  Redo,
  PenLine,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FilePreview, FileTypes } from "@/components/file-preview";
import { FormInput } from "@/components/forms/input";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { type DigitalContentDraft } from "@/features/digital-content-draft";
import { digitalContentDraftStatusUiList } from "@/features/digital-content-draft/dto";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

const assignmentFormSchema = z.object({
  email: z.string().min(1, "请输入邮箱地址").email("邮箱地址格式不正确"),
});

type AssignmentFormData = z.infer<typeof assignmentFormSchema>;

interface DcaDetailDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: DigitalContentDraft | null;
  onStatusChange: (id: string, status: string) => Promise<void>;
  isUpdating: boolean;
  currentDraftIndex: number;
  draftIds: string[];
  onNavigateTo: (id: string) => void;
  onAssign: (
    id: string,
    email: string,
  ) => Promise<{
    success: boolean;
    message?: string;
    errors?: Record<string, string>;
  }>;
}

export function DcaDetailDrawer({
  open,
  onOpenChange,
  data,
  onStatusChange,
  isUpdating = false,
  currentDraftIndex = -1,
  draftIds = [],
  onNavigateTo,
  onAssign,
}: DcaDetailDrawerProps) {
  const [assignPopoverOpen, setAssignPopoverOpen] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const toaster = useToast();

  const assignmentForm = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentFormSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
    },
  });

  const { handleSubmit, reset, setError } = assignmentForm;

  if (!data) {
    return null;
  }

  const audioMeta = data.audioTrackMetadata;

  const calculateDuration = () => {
    if (
      audioMeta &&
      typeof audioMeta.cutSuffixMillisec === "number" &&
      typeof audioMeta.cutPrefixMillisec === "number"
    ) {
      const duration =
        audioMeta.cutSuffixMillisec - audioMeta.cutPrefixMillisec;
      // 向上取整到秒
      const roundedDuration = Math.ceil(duration / 1000) * 1000;
      const { min, sec } = msToParts(roundedDuration);
      return `${min.padStart(2, "0")}:${sec.padStart(2, "0")}`;
    }
    return "--";
  };

  const canNavigateToPrevious = currentDraftIndex > 0;
  const canNavigateToNext = currentDraftIndex < draftIds.length - 1;

  const handleNavigateToPrevious = () => {
    if (canNavigateToPrevious) {
      const prevDraftId = draftIds[currentDraftIndex - 1];
      onNavigateTo(prevDraftId);
    }
  };

  const handleNavigateToNext = () => {
    if (canNavigateToNext) {
      const nextDraftId = draftIds[currentDraftIndex + 1];
      onNavigateTo(nextDraftId);
    }
  };

  const handleAssignment = async (formData: AssignmentFormData) => {
    setIsAssigning(true);
    try {
      const { success, message, errors } = await onAssign(
        data.id,
        formData.email,
      );
      if (success) {
        setAssignPopoverOpen(false);
        reset();
        toaster.success("分配成功");
      } else if (errors?.email) {
        setError("email", { message: errors.email });
      } else {
        throw new Error(message ?? "分配失败");
      }
    } catch (error) {
      toaster.error("分配失败");
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="bg-background min-w-[666px] gap-0 p-0"
        side="right"
      >
        {/* Fixed Header */}
        <div className="border-border inline-flex h-12 items-center justify-between self-stretch border-b-[0.57px] px-5">
          <div className="flex items-start justify-center gap-6">
            <Button
              variant="ghost"
              className="-ml-3 flex h-auto items-center justify-start gap-1.5"
              disabled={!canNavigateToPrevious}
              onClick={handleNavigateToPrevious}
            >
              <CircleChevronLeft
                className={`h-4 w-4 ${canNavigateToPrevious ? "text-foreground" : "text-foreground/30"}`}
              />
              <div
                className={`justify-center text-sm font-normal leading-tight ${canNavigateToPrevious ? "text-foreground/60" : "text-foreground/30"}`}
              >
                上一项
              </div>
            </Button>
            <Button
              variant="ghost"
              className="-ml-6 flex h-auto items-center justify-start gap-1.5"
              disabled={!canNavigateToNext}
              onClick={handleNavigateToNext}
            >
              <CircleChevronRight
                className={`h-4 w-4 ${canNavigateToNext ? "text-foreground" : "text-foreground/30"}`}
              />
              <div
                className={`justify-center text-sm font-normal leading-tight ${canNavigateToNext ? "text-foreground/60" : "text-foreground/30"}`}
              >
                下一项
              </div>
            </Button>
          </div>
          <div className="flex items-center justify-start gap-6">
            <PermissionGuard requiredPermissions={[permissions.dca.edit]}>
              <Select
                value={data.status || ""}
                onValueChange={(status) => onStatusChange(data.id, status)}
                disabled={isUpdating}
              >
                <SelectTrigger className="w-28 rounded" size="sm">
                  <SelectValue placeholder="评审状态" />
                </SelectTrigger>
                <SelectContent>
                  {digitalContentDraftStatusUiList.map((item) => (
                    <SelectItem
                      key={item.value}
                      value={item.value}
                      disabled={item.value === "ASSIGNED"}
                    >
                      {item.text}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </PermissionGuard>
            <PermissionGuard requiredPermissions={[permissions.dca.edit]}>
              <Popover
                open={assignPopoverOpen}
                onOpenChange={(_open) => {
                  setAssignPopoverOpen(_open);
                  if (!_open) {
                    reset();
                  }
                }}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    className="-ml-3 flex h-auto items-center justify-start gap-1.5"
                  >
                    <Redo className="text-foreground h-4 w-4" />
                    <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                      分配给
                    </div>
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  className="bg-background outline-border w-64 rounded p-3 outline-[0.50px] outline-offset-[-0.50px]"
                >
                  <Form {...assignmentForm}>
                    <form
                      onSubmit={handleSubmit(handleAssignment)}
                      className="flex flex-row items-start gap-3"
                    >
                      <FormInput
                        name="email"
                        placeholder="请输入登录邮箱"
                        control={assignmentForm.control}
                      />
                      <Button
                        type="submit"
                        disabled={isAssigning}
                        className="outline-border flex h-9 items-center justify-center gap-1.5 rounded bg-transparent px-3 text-xs font-medium leading-none outline-[0.50px] outline-offset-[-0.50px]"
                        variant="outline"
                      >
                        分配
                      </Button>
                    </form>
                  </Form>
                </PopoverContent>
              </Popover>
            </PermissionGuard>
            <div className="w-6" />
          </div>
        </div>

        {/* Title Bar */}
        <div className="border-border inline-flex h-12 items-center justify-between self-stretch border-b-[0.57px] px-5">
          <SheetTitle className="text-foreground/80 justify-center text-sm font-medium leading-tight">
            {data.title}
          </SheetTitle>
          <Button
            variant="outline"
            size="sm"
            className="bg-background rounded text-xs"
          >
            <PenLine className="h-3 w-3" />
            编辑
          </Button>
        </div>

        {/* Scrollable Content */}
        <ScrollArea className="h-[calc(100vh-96px)]">
          <div className="inline-flex flex-col items-start justify-start gap-6 self-stretch p-5">
            {/* 文件名 */}
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                文件名
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {audioMeta?.title || "--"}
              </div>
            </div>

            {/* 封面图 */}
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                封面图
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {audioMeta?.coverUrl ? (
                  <FilePreview
                    file={audioMeta.coverUrl}
                    fileType={FileTypes.IMAGE}
                    className="h-28 w-28 rounded"
                  />
                ) : (
                  "--"
                )}
              </div>
            </div>

            {/* 作者 */}
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                作者
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {audioMeta?.author || "--"}
              </div>
            </div>

            {/* 专辑名 */}
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                专辑名
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {audioMeta?.albumName || "--"}
              </div>
            </div>

            {/* 发行时间 */}
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                发行时间
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {audioMeta?.publishTime
                  ? dayjs(audioMeta.publishTime).format("YYYY年")
                  : "--"}
              </div>
            </div>

            {/* 风格 */}
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                风格
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {audioMeta?.genre || "--"}
              </div>
            </div>

            {/* 时长 */}
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                时长
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {calculateDuration()}
              </div>
            </div>

            {/* 歌词 */}
            <div className="flex flex-col items-start justify-start gap-2">
              <div className="text-foreground/60 justify-center text-sm font-normal leading-tight">
                歌词
              </div>
              <div className="text-foreground justify-center text-sm font-normal leading-tight">
                {audioMeta?.lyrics ? (
                  <pre className="whitespace-pre-wrap">{audioMeta.lyrics}</pre>
                ) : (
                  "--"
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
