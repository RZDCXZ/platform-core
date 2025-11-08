"use client";

import iso6391 from "iso-639-1";
import Link from "next/link";

import { ContentModal } from "@/app/(admin)/mpm/components/content-modal";
import { ContentRenderer } from "@/app/(admin)/mpm/components/content-renderer";
import { DescriptionItem } from "@/components/description";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { DeliveryRecord } from "@/features/push/delivery-record";

interface DeliveryRecordMessagesProps {
  deliveryRecord: DeliveryRecord;
}

export function DeliveryRecordMessages({
  deliveryRecord,
}: DeliveryRecordMessagesProps) {
  const { message } = deliveryRecord;
  return (
    <div className="w-2/3 overflow-y-auto p-5 pb-1">
      {message.channelConfig.map((config, index) => (
        <div
          key={index}
          className="border-border-table mb-4 rounded-lg border-[0.5px] p-4"
        >
          <div className="text-sm">
            <div className="space-y-6">
              <DescriptionItem label="语言">
                {iso6391.getNativeName(config.language)}
              </DescriptionItem>
              <DescriptionItem label="标题">
                {"title" in config ? config.title : message.title}
              </DescriptionItem>
              {"content" in config && (
                <DescriptionItem
                  label={
                    <div className="flex items-center gap-2">
                      内容
                      <ContentModal
                        content={config.content}
                        modalTitle="内容详情"
                      />
                    </div>
                  }
                >
                  <ContentRenderer content={config.content} />
                </DescriptionItem>
              )}
              {"action" in config && config.action && (
                <DescriptionItem label="动作">
                  <div className="flex flex-col gap-2">
                    <RadioGroup
                      value={config.action}
                      className="flex items-center gap-6"
                    >
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="url" />
                        <span>应用外链接</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="internal" />
                        <span>应用内链接</span>
                      </div>
                    </RadioGroup>
                    {"actionContent" in config &&
                      config.actionContent &&
                      (config.action === "url" ? (
                        <Link
                          href={config.actionContent}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline underline-offset-2"
                        >
                          {config.actionContent}
                        </Link>
                      ) : (
                        <span className="text-foreground/60 underline">
                          {config.actionContent}
                        </span>
                      ))}
                  </div>
                </DescriptionItem>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
