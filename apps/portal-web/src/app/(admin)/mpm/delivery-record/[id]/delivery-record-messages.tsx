"use client";

import iso6391 from "iso-639-1";
import { Eye } from "lucide-react";
import Link from "next/link";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DeliveryRecord } from "@/features/delivery-record";

interface DeliveryRecordMessagesProps {
  deliveryRecord: DeliveryRecord;
}

export function DeliveryRecordMessages({
  deliveryRecord,
}: DeliveryRecordMessagesProps) {
  const { message } = deliveryRecord;
  return (
    <div className="h-full grow">
      <ScrollArea className="size-full p-5" scrollHideDelay={100}>
        <div className="flex w-full min-w-full flex-col items-center justify-start gap-5">
          {message.channelConfig.map((config, index) => (
            <Card key={index} className="w-full rounded-[4px] p-5">
              <Description>
                <DescriptionContent>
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
                          <Eye size={16} className="text-foreground/80" />
                        </div>
                      }
                    >
                      {config.content}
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
                        {"actionContent" in config && config.actionContent && (
                          <Link
                            href={config.actionContent}
                            className="underline underline-offset-2"
                          >
                            {config.actionContent}
                          </Link>
                        )}
                      </div>
                    </DescriptionItem>
                  )}
                </DescriptionContent>
              </Description>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
