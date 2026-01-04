"use client";

import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { ResourcePickerActions } from "./resource-picker-actions";
import { ResourcePickerLabelList } from "./resource-picker-label-list";
import { ResourcePickerPanel } from "./resource-picker-panel";
import { ResourcePickerPreview } from "./resource-picker-preview";
import { useResourcePicker } from "./use-resource-picker";

export function ResourcePickerDialog() {
  const { onClose } = useResourcePicker();
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="w-[804px] !max-w-[804px] gap-0 p-0">
        <DialogHeader>
          <DialogTitle className="border-separator border-b px-5 py-4 text-sm font-medium">
            从资源库选择
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="p-0">
          <div className="flex w-full">
            <div className="border-separator w-[300px] shrink-0 space-y-6 border-r p-5">
              <ResourcePickerLabelList />
              <ResourcePickerPreview />
            </div>
            <div className="relative flex w-full grow flex-col items-center justify-start space-y-6 p-5">
              <ResourcePickerPanel />
              <ResourcePickerActions />
            </div>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
