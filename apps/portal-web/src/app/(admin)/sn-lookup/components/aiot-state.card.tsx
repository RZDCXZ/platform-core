"use client";

import { copyToClipboard } from "@repo/ts-utils/helpers";
import { Description, DescriptionTitle } from "@repo/ui/description";
import { Copy } from "@repo/ui/icons";
import { Tooltip } from "@repo/ui/tooltip";

import { useToast } from "@/hooks/use-toast";

import { ContentCard } from "./content.card";

function AIoTStateCard({
  gearStateResult,
}: {
  gearStateResult: unknown | undefined;
}) {
  const toaster = useToast();
  return (
    <ContentCard>
      <Description>
        <DescriptionTitle
          title={
            <div className="flex justify-start items-center">
              AIoT 实时状态
              <Tooltip dataTheme="light" message="复制" position="top">
                <Copy
                  className="cursor-pointer pl-2 text-[#005bf6] bg-[#e1e3e8]"
                  onClick={() => {
                    if (gearStateResult) {
                      copyToClipboard(JSON.stringify(gearStateResult, null, 2));
                      toaster.success("复制成功");
                    }
                  }}
                />
              </Tooltip>
            </div>
          }
        />
        {gearStateResult ? (
          <pre className="max-h-[600px] overflow-auto whitespace-pre-wrap">
            {JSON.stringify(gearStateResult, null, 2)}
          </pre>
        ) : (
          <div className="flex justify-center items-center min-h-40">
            无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { AIoTStateCard };
