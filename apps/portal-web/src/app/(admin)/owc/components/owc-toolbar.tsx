"use client";

import { Check, Eye, Send, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { NakedCard } from "@/components/card-container";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { LanguageSelector } from "@/features/website-content/react/language-selector";

interface PreviewItem {
  label: string;
  url: string;
}

interface OWCToolbarProps {
  language: string;
  onLanguageChange: (lang: string) => void;
  onSave?: () => void | Promise<void>;
  onPublish?: () => void | Promise<void>;
  previewUrl?: string;
  previewList?: PreviewItem[];
  canEdit?: boolean;
}

export function OWCToolbar({
  language,
  onLanguageChange,
  onSave,
  onPublish,
  previewUrl,
  previewList,
  canEdit = true,
}: OWCToolbarProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const handleSave = async () => {
    if (!onSave) return;

    setIsSaving(true);
    try {
      await onSave();
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!onPublish) return;

    setIsPublishing(true);
    try {
      await onPublish();
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <NakedCard className="flex h-14 flex-row items-center justify-between !px-5 !py-3">
      <div className="flex items-center justify-center gap-6">
        <LanguageSelector value={language} onChange={onLanguageChange} />
        <span className="text-secondary-foreground/35 text-sm">
          切换语言前，请先保存当前语言设置
        </span>
      </div>
      {canEdit && (
        <div className="flex items-center justify-center gap-3">
          <div className="flex items-center justify-center">
            <ResponsiveButton
              type="button"
              variant="ghost"
              className="text-foreground/60 h-8 rounded-lg px-3 font-normal"
              onClick={handleSave}
              disabled={isSaving || isPublishing}
              icon={isSaving ? Loader2 : Check}
              label="保存"
            />
            {previewList && previewList.length > 0 ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <ResponsiveButton
                    type="button"
                    variant="ghost"
                    className="text-foreground/60 h-8 rounded-lg px-3 font-normal"
                    disabled={isSaving || isPublishing}
                    icon={Eye}
                    label="预览"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {previewList.map((item, index) => (
                    <DropdownMenuItem key={index} asChild>
                      <Link
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full"
                      >
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                href={previewUrl || "#"}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ResponsiveButton
                  type="button"
                  variant="ghost"
                  className="text-foreground/60 h-8 rounded-lg px-3 font-normal"
                  disabled={isSaving || isPublishing || !previewUrl}
                  icon={Eye}
                  label="预览"
                />
              </Link>
            )}
          </div>
          <ResponsiveButton
            className="h-8 rounded-lg px-3"
            disabled={isSaving || isPublishing}
            onClick={handlePublish}
            icon={isPublishing ? Loader2 : Send}
            label="保存并发布"
          />
        </div>
      )}
    </NakedCard>
  );
}
