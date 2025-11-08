import iso6391 from "iso-639-1";

import { ContentModal } from "@/app/(admin)/mpm/components/content-modal";
import { ContentRenderer } from "@/app/(admin)/mpm/components/content-renderer";
import { DescriptionItem } from "@/components/description";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { type Message } from "@/features/push/message";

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
    <div className="w-2/3 overflow-y-auto p-5 pb-1">
      {channelConfig.map((config, index) => (
        <div
          key={index}
          className="border-border-table mb-4 rounded-lg border-[0.5px] p-4"
        >
          <div className="text-sm">
            {"title" in config && config.title && (
              <div className="space-y-6">
                <DescriptionItem label="语言">
                  {iso6391.getNativeName(config.language) || "-"}
                </DescriptionItem>
                <DescriptionItem label="标题">
                  {config.title || "-"}
                </DescriptionItem>

                {config.content && (
                  <DescriptionItem
                    label={
                      <div className="flex items-center gap-1">
                        <span>内容</span>
                        <ContentModal
                          content={config.content}
                          modalTitle="详细信息"
                        />
                      </div>
                    }
                  >
                    <ContentRenderer content={config.content} />
                  </DescriptionItem>
                )}

                {/* INSITE独有的HTML内容 */}
                {config.channelType === "INSITE" &&
                  "html" in config &&
                  config.html && (
                    <DescriptionItem
                      label={
                        <div className="flex items-center gap-1">
                          <span>HTML内容</span>
                          <ContentModal
                            html={config.html}
                            modalTitle="HTML内容详情"
                          />
                        </div>
                      }
                    >
                      <ContentRenderer html={config.html} />
                    </DescriptionItem>
                  )}

                {/* INSITE独有的Markdown内容 */}
                {config.channelType === "INSITE" &&
                  "markdown" in config &&
                  config.markdown && (
                    <DescriptionItem
                      label={
                        <div className="flex items-center gap-1">
                          <span>Markdown格式内容</span>
                          <ContentModal
                            markdown={config.markdown}
                            modalTitle="Markdown内容详情"
                          />
                        </div>
                      }
                    >
                      <ContentRenderer markdown={config.markdown} />
                    </DescriptionItem>
                  )}

                {/* APPPUSH独有的角标数 */}
                {config.channelType === "APPPUSH" &&
                  "badge" in config &&
                  config.badge && (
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
                        <RadioGroupItem value="url" />
                        <span className="text-sm">应用外链接</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="internal" />
                        <span className="text-sm">应用内链接</span>
                      </div>
                    </RadioGroup>
                    {"actionContent" in config &&
                      config.actionContent &&
                      (config.action === "url" ? (
                        <a
                          href={config.actionContent}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary text-sm underline underline-offset-2"
                        >
                          {config.actionContent}
                        </a>
                      ) : (
                        <span className="text-foreground/60 text-sm underline">
                          {config.actionContent}
                        </span>
                      ))}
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
