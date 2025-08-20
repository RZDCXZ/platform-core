"use client";

import { Save, X } from "lucide-react";

import { Button } from "@/components/ui/button";

interface MessageActionsProps {
  onPublish: () => void;
  onSaveDraft: () => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function MessageActions({
  onPublish,
  onSaveDraft,
  onCancel,
  isSubmitting = false,
}: MessageActionsProps) {
  return (
    <>
      <Button
        type="button"
        variant="default"
        size="sm"
        className="bg-primary text-primary-foreground h-8 rounded"
        onClick={onPublish}
        disabled={isSubmitting}
      >
        <Save className="size-4" />
        <span className="text-xs font-medium">保存并发布</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit gap-1.5 rounded bg-transparent"
        onClick={onSaveDraft}
        disabled={isSubmitting}
      >
        <span className="text-foreground text-xs font-medium">保存草稿</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit gap-1.5 rounded bg-transparent"
        onClick={onCancel}
        disabled={isSubmitting}
      >
        <X className="size-4" />
        <span className="text-foreground text-xs font-medium">取消</span>
      </Button>
    </>
  );
}
