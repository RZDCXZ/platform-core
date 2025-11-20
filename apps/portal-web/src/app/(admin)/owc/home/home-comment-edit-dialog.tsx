"use client";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check, X } from "lucide-react";

import { FormControlledCheckbox } from "@/components/forms/checkbox/form-checkbox";
import { FormInput } from "@/components/forms/input";
import { FormTextarea } from "@/components/forms/textarea";
import { FormUploader } from "@/components/forms/upload/form-uploader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";

import { useHome } from "./use-home";

export function HomeEditCommentDialog() {
  const {
    showCommentEditDialog,
    setShowCommentEditDialog,
    commentForm,
    handleSaveEditComment,
    handleCancelEditComment,
    currentEditComment,
  } = useHome();
  const { control, watch } = commentForm;
  const isCircle = watch("imageCircle");
  return (
    <Dialog
      open={showCommentEditDialog}
      onOpenChange={(open) => setShowCommentEditDialog(open)}
    >
      <DialogContent className="bg-card w-[460px] gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">
            {currentEditComment !== undefined ? "编辑用户评价" : "添加用户评价"}
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="p-0">
          <Form {...commentForm}>
            <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
              <FormInput
                name="type"
                label="类型（非必填）"
                control={control}
                placeholder="请输入"
                allowClear
              />
              <FormInput
                name="name"
                label="名称（非必填）"
                control={control}
                placeholder="请输入"
                allowClear
              />
              <div className="flex items-end">
                <FormUploader
                  label="图片（非必填）"
                  accept="image/*"
                  control={control}
                  name="imageUrl"
                  maxFiles={1}
                  upload={{
                    uploadDir: uploadPaths.officialWebsite.home.comment.image,
                  }}
                  layout={{
                    selectorConfigs: {
                      media: {
                        width: "80px",
                        height: "80px",
                        borderRadius: isCircle ? "full" : "lg",
                      },
                    },
                    listConfigs: {
                      fileItemMedia: {
                        width: "80px",
                        height: "80px",
                        borderRadius: isCircle ? "full" : "lg",
                      },
                    },
                  }}
                />
                <span className="text-foreground/35 text-sm">
                  无论图片尺寸如何,将按高度等比例压缩。
                </span>
              </div>

              <FormControlledCheckbox
                name="imageCircle"
                control={control}
                label="切为圆形"
              />
              <FormTextarea
                name="content"
                label="内容（非必填）"
                control={control}
                placeholder="请输入，50字以内"
                rows={5}
              />
            </div>
          </Form>
        </DialogBody>
        <DialogFooter className="gap-3 px-5 py-3">
          <Button
            color="primary"
            size="sm"
            type="button"
            className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
            onClick={handleSaveEditComment}
          >
            <Check className="size-4" />
            确定
          </Button>
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
              onClick={handleCancelEditComment}
            >
              <X className="size-4" />
              取消
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
