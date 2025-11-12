"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { FormInput } from "@/components/forms/input";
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
import type { CustomFileInputProps } from "@/components/uploader";

import {
  fileInfoEditSchema,
  type FileInfoEditSchemaType,
} from "./schema";

/**
 * 文件信息编辑器组件
 * 用于编辑已上传文件的基本信息
 */
export const FileInfoEditor: React.FC<CustomFileInputProps> = ({
  onFilesChange,
  currentFile,
  onClose,
  mode,
}) => {
  const form = useForm<FileInfoEditSchemaType>({
    resolver: zodResolver(fileInfoEditSchema),
    defaultValues: {
      name: currentFile?.name || "",
      mimeType: currentFile?.type || "",
      settings: currentFile?.metadata?.settings as string || "",
    },
  });

  const { control, handleSubmit, reset } = form;

  // 当 currentFile 改变时重置表单
  useEffect(() => {
    if (currentFile) {
      reset({
        name: currentFile.name || "",
        mimeType: currentFile.type || "",
        settings: currentFile.metadata?.settings as string || "",
      });
    }
  }, [currentFile, reset]);

  const handleFormSubmit = handleSubmit((data) => {
    if (!currentFile) return;

    // 构造更新后的文件信息
    const updatedFile = {
      url: currentFile.url || "",
      type: data.mimeType || currentFile.type,
      metadata: {
        settings: data.settings || currentFile.metadata?.settings,
      }
    };

    // 通过回调更新文件信息
    onFilesChange([updatedFile]);
    onClose();
  });

  // 只在更新模式下显示（编辑现有文件）
  if (mode !== "update" || !currentFile) {
    return null;
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="p-0">
        <DialogHeader>
          <DialogTitle className="border-border border-b-[0.5px] px-5 py-4 text-sm font-medium leading-5">
            编辑文件信息
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleFormSubmit} className="contents">
            <DialogBody className="p-0">
              <div className="space-y-5 p-5">
                <FormInput
                  control={control}
                  id="mimeType"
                  name="mimeType"
                  placeholder="请输入文件类型"
                  label="文件类型"
                />

                <FormInput
                  control={control}
                  id="settings"
                  name="settings"
                  placeholder="请输入配置信息"
                  label="配置信息"
                  classNames={{
                    input: "font-mono",
                  }}
                />
              </div>
            </DialogBody>

            <DialogFooter className="border-border border-t px-5 py-3">
              <Button
                color="primary"
                size="sm"
                type="submit"
                className="rounded-lg"
              >
                <Check size={16} />
                确定
              </Button>

              <DialogClose asChild>
                <Button
                  className="rounded-lg"
                  type="button"
                  variant="outline"
                  onClick={onClose}
                >
                  <X size={16} />
                  取消
                </Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
