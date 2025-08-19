import { DescriptionItem } from "@/components/description";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { type Message } from "@/features/message";

import { ContentModal } from "./content-modal";

interface ChannelConfigContentProps {
  channelConfig: Message["channelConfig"];
}

export function ChannelConfigContent({
  channelConfig,
}: ChannelConfigContentProps) {
  if (!channelConfig || channelConfig.length === 0) {
    return null;
  }

  return (
    <div className="h-[618px] w-2/3 min-w-[700px] overflow-y-auto p-5 pb-1">
      {channelConfig.map((config, index) => (
        <div
          key={index}
          className="border-border-table mb-4 rounded-lg border-[0.5px] p-4"
        >
          <div className="text-sm">
            {config.channelType === "APPPUSH" && "title" in config && (
              <div className="space-y-6">
                <DescriptionItem label="语言">
                  {config.language || "-"}
                </DescriptionItem>
                <DescriptionItem label="标题">
                  {config.title || "-"}
                </DescriptionItem>
                <DescriptionItem
                  label={
                    <div className="flex items-center gap-1">
                      <span>内容</span>
                      <ContentModal
                        content={config.content || ""}
                        modalTitle="详细信息"
                      />
                    </div>
                  }
                >
                  <div className="truncate text-sm">
                    {config.content || "-"}
                  </div>
                </DescriptionItem>

                {"badge" in config && config.badge && (
                  <DescriptionItem label="角标数">
                    {config.badge}
                  </DescriptionItem>
                )}
                {"action" in config && config.action && (
                  <DescriptionItem label="动作">
                    <RadioGroup
                      value={config.action || ""}
                      className="mb-2 flex flex-row gap-4"
                    >
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="url" disabled />
                        <span className="text-sm">应用外链接</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="internal" disabled />
                        <span className="text-sm">应用内链接</span>
                      </div>
                    </RadioGroup>
                    {"actionContent" in config && config.actionContent && (
                      <div className="text-sm underline">
                        {config.actionContent}
                      </div>
                    )}
                  </DescriptionItem>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
