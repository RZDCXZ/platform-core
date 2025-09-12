"use client";

import { ReactNode, useState } from "react";

import { NakedCard } from "@/components/card-container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type OWCContentType = {
  key: string;
  title?: string;
  children?: ReactNode;
  customMenuItem?: ReactNode;
};

interface OWCContentProps {
  content: OWCContentType[];
  menuClassName?: string;
  detailClassName?: string;
  selected?: OWCContentType;
  onSelectedChange?: (selected: OWCContentType) => void;
}

export function OWCContent({
  content,
  menuClassName,
  detailClassName,
  selected: externalSelected,
  onSelectedChange,
}: OWCContentProps) {
  const [internalSelected, setInternalSelected] = useState<OWCContentType>(
    content[0],
  );
  const selected = externalSelected || internalSelected;
  const setSelected = onSelectedChange || setInternalSelected;
  return (
    <div className="w-full grow overflow-hidden">
      <NakedCard className="max-h-full w-full flex-row items-stretch overflow-hidden">
        <div
          className={cn("flex w-[200px] flex-col gap-y-1 p-5", menuClassName)}
        >
          {content.map((c) =>
            c.customMenuItem ? (
              c.customMenuItem
            ) : (
              <Button
                key={c.key}
                type="button"
                onClick={() => setSelected(c)}
                variant="ghost"
                className={cn(
                  "h-8 w-full justify-start rounded-[6px] px-1.5 py-2 font-normal",
                  { "bg-accent": selected.key === c.key },
                )}
              >
                {c.title}
              </Button>
            ),
          )}
        </div>
        <div className="max-h-full grow overflow-auto border-l">
          <div className={cn("w-full p-5", detailClassName)}>
            {selected.children}
          </div>
        </div>
      </NakedCard>
    </div>
  );
}
