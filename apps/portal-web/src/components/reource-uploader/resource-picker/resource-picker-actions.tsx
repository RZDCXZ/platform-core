"use client";

import { Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";

import { useResourcePicker } from "./use-resource-picker";

export function ResourcePickerActions() {
  const { selectResource, onSelcted, modalRef } = useResourcePicker();
  return (
    <div className="flex h-8 w-full items-center justify-end gap-3 absolute bottom-4 right-4">
      <Button
        data-cy="delete-confirmation"
        size="sm"
        type="button"
        className="gap-[6px] rounded-lg"
        disabled={!selectResource}
        onClick={() => {
          onSelcted?.(selectResource?.url ?? "", selectResource);
          modalRef.current?.close();
        }}
      >
        <Check size={16} />
        确定
      </Button>
      <DialogClose asChild>
        <Button
          data-cy="delete-confirmation-cancel"
          size="sm"
          variant="outline"
          className="gap-[6px] rounded-lg"
        >
          <X size={16} />
          取消
        </Button>
      </DialogClose>
    </div>
  );
}
