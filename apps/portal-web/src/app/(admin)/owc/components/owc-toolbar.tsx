"use client";

import { Check, Eye, Send, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { NakedCard } from "@/components/card-container";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
            <Button
              type="button"
              variant="ghost"
              className="text-foreground/60 h-8 gap-1.5 rounded-lg px-3 font-normal"
              onClick={handleSave}
              disabled={isSaving || isPublishing}
            >
              <>
                {isSaving ? (
                  <Loader2 size={16} className="mr-1.5 animate-spin" />
                ) : (
                  <Check size={16} className="text-foreground" />
                )}
                保存
              </>
            </Button>
            {previewList && previewList.length > 0 ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-foreground/60 h-8 gap-1.5 rounded-lg px-3 font-normal"
                    disabled={isSaving || isPublishing}
                  >
                    <Eye size={16} className="text-foreground" />
                    预览
                  </Button>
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
                <Button
                  type="button"
                  variant="ghost"
                  className="text-foreground/60 h-8 gap-1.5 rounded-lg px-3 font-normal"
                  disabled={isSaving || isPublishing || !previewUrl}
                >
                  <Eye size={16} className="text-foreground" />
                  预览
                </Button>
              </Link>
            )}
          </div>
          <Button
            className="h-8 gap-1.5 rounded-lg px-3"
            disabled={isSaving || isPublishing}
            onClick={handlePublish}
          >
            {isPublishing ? (
              <Loader2 size={16} className="mr-1.5 animate-spin" />
            ) : (
              <Send size={16} />
            )}
            保存并发布
          </Button>
        </div>
      )}
    </NakedCard>
  );
}
