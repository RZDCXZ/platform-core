"use client";

import { copyToClipboard } from "@repo/ts-utils/helpers";
import { Copy, PackageOpen } from "lucide-react";

import { Description, DescriptionTitle } from "@/components/description";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";

import { ContentCard } from "./content.card";

function AIoTStateCard({ gearStateResult }: { gearStateResult?: unknown }) {
  const toaster = useToast();
  return (
    <ContentCard>
      <Description>
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title={
            <div className="flex items-center justify-between">
              AIoT 实时状态
              <Tooltip>
                <TooltipTrigger>
                  <Copy
                    className="text-foreground/60 cursor-pointer"
                    onClick={() => {
                      if (gearStateResult) {
                        copyToClipboard(
                          JSON.stringify(gearStateResult, null, 2),
                        );
                        toaster.success("复制成功");
                      }
                    }}
                    size={14}
                  />
                </TooltipTrigger>
                <TooltipContent>
                  <p>复制</p>
                </TooltipContent>
              </Tooltip>
            </div>
          }
        />
        {gearStateResult ? (
          <pre className="h-[600px] overflow-auto whitespace-pre-wrap p-5">
            {JSON.stringify(gearStateResult, null, 2)}
          </pre>
        ) : (
          <div className="text-foreground/60 gap-4.5 min-h-50 flex flex-col items-center justify-center">
            <PackageOpen size={24} />
            暂无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { AIoTStateCard };
