import { copyToClipboard } from "@repo/ts-utils/copy";
import { Copy } from "lucide-react";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Character } from "@/features/character";
import { useToast } from "@/hooks/use-toast";

function CharacterInfo({
  character,
  isShowTunedLLM = true,
}: {
  character?: Character;
  isShowTunedLLM: boolean;
}) {
  const toaster = useToast();
  if (!character) return null;
  return (
    <div className="flex h-full flex-1 gap-6">
      <Description className="self-stretch">
        <DescriptionContent className="gap-7">
          <DescriptionItem label="角色">
            <div className="break-all text-sm">{character.name || "--"}</div>
          </DescriptionItem>
          <DescriptionItem label="角色ID">
            <div className="flex items-center gap-2">
              <div className="break-all text-sm">{character?.id}</div>
              <Tooltip>
                <TooltipTrigger asChild className="flex items-center">
                  <Copy
                    className="text-primary size-4 cursor-pointer"
                    onClick={() => {
                      copyToClipboard(character?.id);
                      toaster.success("ID已复制到剪贴板");
                    }}
                  />
                </TooltipTrigger>
                <TooltipContent>复制</TooltipContent>
              </Tooltip>
            </div>
          </DescriptionItem>
          <DescriptionItem label="角色标签">
            <div className="flex flex-wrap gap-2">
              {character?.tags?.length
                ? character.tags.map((tag, index) => (
                    <Badge
                      key={`resource-${index + 1}`}
                      style={{
                        color: tag.color,
                        backgroundColor: `${tag.color}1A`,
                      }}
                      className="flex h-6 items-center gap-1.5 rounded px-3 text-sm leading-tight"
                    >
                      {tag.name}
                    </Badge>
                  ))
                : "--"}
            </div>
          </DescriptionItem>
          {isShowTunedLLM && (
            <DescriptionItem label="预训练大模型">
              {character?.tunedLLM?.name}
            </DescriptionItem>
          )}
          <DescriptionItem label="声音资源">
            {character.voice?.name}
          </DescriptionItem>
          <DescriptionItem label="绑定虚拟设备数">
            {character?.deviceNum}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </div>
  );
}

export { CharacterInfo };
