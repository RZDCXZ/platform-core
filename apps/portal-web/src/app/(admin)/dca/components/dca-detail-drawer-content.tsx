"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  CircleChevronLeft,
  CircleChevronRight,
  Redo,
  PenLine,
  Save,
  X,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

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

import { DcaDetailEdit } from "./dca-detail-edit";
import { DcaDetailView } from "./dca-detail-view";

const assignmentFormSchema = z.object({
  email: z.string().min(1, "请输入邮箱地址").email("邮箱地址格式不正确"),
});

export const editFormSchema = z.object({
  audioTrackMetadata: z
    .object({
      title: z.string().optional(),
      author: z.string().optional(),
      lyrics: z.string().optional(),
      genre: z.string().optional(),
      coverUrl: z.string().optional(),
      publishTime: z.string().optional(),
      albumName: z.string().optional(),
      cutPrefixMillisec: z.number().optional(),
      cutSuffixMillisec: z.number().optional(),
    })
    .optional(),
});

type AssignmentFormData = z.infer<typeof assignmentFormSchema>;
export type EditFormData = z.infer<typeof editFormSchema>;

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
  onUpdate: (id: string, data: EditFormData) => Promise<void>;
}

export function DcaDetailDrawerContent({
  open,
  onOpenChange,
  data,
  onStatusChange,
  isUpdating = false,
  currentDraftIndex = -1,
  draftIds = [],
  onNavigateTo,
  onAssign,
  onUpdate,
}: DcaDetailDrawerProps) {
  const [assignPopoverOpen, setAssignPopoverOpen] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toaster = useToast();

  const assignmentForm = useForm<AssignmentFormData>({
    resolver: zodResolver(assignmentFormSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
    },
  });

  const editForm = useForm<EditFormData>({
    resolver: zodResolver(editFormSchema),
    mode: "onChange",
  });

  const {
    handleSubmit: handleAssignmentSubmit,
    reset: resetAssignmentForm,
    setError: setAssignmentError,
  } = assignmentForm;
  const {
    handleSubmit: handleEditSubmit,
    reset: resetEditForm,
    setValue: setEditValue,
  } = editForm;

  useEffect(() => {
    if (data) {
      resetEditForm({
        audioTrackMetadata: {
          title: data.audioTrackMetadata?.title || "",
          author: data.audioTrackMetadata?.author || "",
          lyrics: data.audioTrackMetadata?.lyrics || "",
          genre: data.audioTrackMetadata?.genre || "",
          coverUrl: data.audioTrackMetadata?.coverUrl || "",
          publishTime: data.audioTrackMetadata?.publishTime,
          albumName: data.audioTrackMetadata?.albumName || "",
          cutPrefixMillisec: data.audioTrackMetadata?.cutPrefixMillisec,
          cutSuffixMillisec: data.audioTrackMetadata?.cutSuffixMillisec,
        },
      });
    }
  }, [data, resetEditForm]);

  useEffect(() => {
    if (!open) {
      setIsEditing(false);
      setIsSubmitting(false);
    }
  }, [open]);

  const handleRegionChange = useCallback(
    (start: number, end: number) => {
      if (isEditing) {
        setEditValue(
          "audioTrackMetadata.cutPrefixMillisec",
          Math.round(start * 1000), // 转换为毫秒
        );
        setEditValue(
          "audioTrackMetadata.cutSuffixMillisec",
          Math.round(end * 1000), // 转换为毫秒
        );
      }
    },
    [isEditing, setEditValue],
  );

  if (!data) {
    return null;
  }

  const canNavigateToPrevious = currentDraftIndex > 0 && !isEditing;
  const canNavigateToNext =
    currentDraftIndex < draftIds.length - 1 && !isEditing;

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
        resetAssignmentForm();
        toaster.success("分配成功");
      } else if (errors?.email) {
        setAssignmentError("email", { message: errors.email });
      } else {
        throw new Error(message ?? "分配失败");
      }
    } catch (error) {
      toaster.error("分配失败");
    } finally {
      setIsAssigning(false);
    }
  };

  const handleEditSubmitForm = async (formData: EditFormData) => {
    setIsSubmitting(true);
    try {
      await onUpdate(data.id, formData);
      toaster.success("更新成功");
      setIsEditing(false);
    } catch (error) {
      toaster.error("更新失败");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditMode = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    resetEditForm();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="bg-background min-w-[888px] gap-0 p-0"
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
                  {digitalContentDraftStatusUiList
                    .filter((item) => item.value !== "STORED")
                    .map((item) => (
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
                    resetAssignmentForm();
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
                      onSubmit={handleAssignmentSubmit(handleAssignment)}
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
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <Button
                  onClick={handleEditSubmit(handleEditSubmitForm)}
                  variant="default"
                  size="sm"
                  className="rounded text-xs"
                  disabled={isSubmitting}
                >
                  <Save className="h-3 w-3" />
                  保存
                </Button>
                <Button
                  onClick={handleCancelEdit}
                  variant="outline"
                  size="sm"
                  className="bg-background rounded text-xs"
                  disabled={isSubmitting}
                >
                  <X className="h-3 w-3" />
                  取消
                </Button>
              </>
            ) : (
              <PermissionGuard requiredPermissions={[permissions.dca.edit]}>
                <Button
                  onClick={handleEditMode}
                  variant="outline"
                  size="sm"
                  className="bg-background rounded text-xs"
                >
                  <PenLine className="h-3 w-3" />
                  编辑
                </Button>
              </PermissionGuard>
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <ScrollArea className="h-[calc(100vh-96px)]">
          {isEditing ? (
            <DcaDetailEdit
              data={data}
              editForm={editForm}
              handleRegionChange={handleRegionChange}
            />
          ) : (
            <DcaDetailView data={data} />
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
