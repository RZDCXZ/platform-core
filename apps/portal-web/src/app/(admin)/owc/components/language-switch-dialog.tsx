"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface LanguageSwitchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCancel: () => void;
  onDiscardChanges: () => void;
  onSaveAndSwitch: () => void | Promise<void>;
}

export function LanguageSwitchDialog({
  open,
  onOpenChange,
  onCancel,
  onDiscardChanges,
  onSaveAndSwitch,
}: LanguageSwitchDialogProps) {
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveAndSwitch = async () => {
    setIsSaving(true);
    try {
      await onSaveAndSwitch();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>切换语言</AlertDialogTitle>
          <AlertDialogDescription>
            当前表单有未保存的修改，您希望如何处理？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex gap-2">
          <AlertDialogCancel onClick={onCancel} disabled={isSaving}>
            取消切换
          </AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={onDiscardChanges}
            disabled={isSaving}
          >
            继续切换并丢弃更改
          </Button>
          <Button
            variant="default"
            onClick={handleSaveAndSwitch}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                保存中...
              </>
            ) : (
              "先保存再切换"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
