"use client";

import { copyToClipboard } from "@repo/ts-utils/helpers";
import { Description, DescriptionTitle } from "@repo/ui/description";
import { Copy } from "@repo/ui/icons";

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
          title={
            <div className="flex items-center justify-start">
              AIoT 实时状态
              <Tooltip>
                <TooltipTrigger>
                  <Copy
                    className="cursor-pointer bg-[#e1e3e8] pl-2 text-[#005bf6]"
                    onClick={() => {
                      if (gearStateResult) {
                        copyToClipboard(
                          JSON.stringify(gearStateResult, null, 2),
                        );
                        toaster.success("复制成功");
                      }
                    }}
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
          <pre className="max-h-[600px] overflow-auto whitespace-pre-wrap">
            {JSON.stringify(gearStateResult, null, 2)}
          </pre>
        ) : (
          <div className="flex min-h-40 items-center justify-center">
            无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { AIoTStateCard };
