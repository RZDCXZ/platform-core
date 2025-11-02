"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, X } from "lucide-react";
import { useEffect, useRef } from "react";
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

import {
  resourceInfoEditSchema,
  type ResourceInfoEditSchemaType,
} from "./schema";

export function ResourceInfoEditModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit?: (data: Partial<ResourceInfoEditSchemaType>) => void;
  defaultValues?: Partial<ResourceInfoEditSchemaType>;
}) {
  const modalRef = useRef<HTMLDialogElement | null>(null);
  const form = useForm<ResourceInfoEditSchemaType>({
    resolver: zodResolver(resourceInfoEditSchema),
    defaultValues: {
      settings: defaultValues?.settings,
      mimeType: defaultValues?.mimeType,
    },
  });

  const { control, handleSubmit } = form;

  useEffect(() => {
    if (open) {
      modalRef.current?.showModal();
    } else {
      modalRef.current?.close();
    }
  }, [open]);

  const handleClick = handleSubmit((data) => {
    onSubmit?.(data);
    onClose();
  });

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="p-0">
        <DialogHeader className="">
          <DialogTitle className="border-border border-b-[0.5px] px-5 py-4 text-sm font-medium leading-5">
            完善该文件信息
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleClick} className="contents">
            <DialogBody className="p-0">
              <div className="space-y-5 p-5">
                <FormInput
                  control={control}
                  id="mimeType"
                  name="mimeType"
                  placeholder="请输入"
                  label="文件类型"
                />
                <FormInput
                  control={control}
                  id="settings"
                  name="settings"
                  placeholder="请输入"
                  label="settings"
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
                type="button"
                className="rounded-lg"
                onClick={() => {
                  void handleClick();
                }}
              >
                <Check size={16} />
                确定
              </Button>

              <DialogClose asChild>
                <Button className="rounded-lg" type="button" variant="outline">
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
}
