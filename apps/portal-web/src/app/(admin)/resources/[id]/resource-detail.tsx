"use client";

import { ymdhms } from "@repo/ts-utils/helpers";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { FilePreview } from "@/components/file-preview";
import { TextTruncate } from "@/components/text-truncate";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Resource } from "@/features/resource";

function ResourceDetail({ resource }: { resource: Resource }) {
  return (
    <Card className="border-border w-[360px] rounded border-[0.5px] py-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
      <CardContent className="gap-6! !grid lg:grid-cols-1">
        <Description>
          <DescriptionContent className="lg:grid-cols-1">
            <DescriptionItem key="1" label="资源 ID">
              {resource.id || "--"}
            </DescriptionItem>
            <DescriptionItem key="key" label="资源 KEY">
              {resource.key || "--"}
            </DescriptionItem>
            <DescriptionItem key="2" label="内容">
              {resource.url ? (
                <FilePreview
                  className="h-[120px] w-[120px] overflow-hidden rounded"
                  file={resource.url}
                />
              ) : (
                <p className="text-base-content/80 text-sm">暂无</p>
              )}
            </DescriptionItem>
            <DescriptionItem key="3" label="标签">
              {resource.labels?.length
                ? resource.labels.map((item, index) => (
                    <Badge
                      style={{
                        color: item.color,
                        backgroundColor: `${item.color}1A`,
                      }}
                      key={`resource-${index + 1}`}
                    >
                      <TextTruncate maxLength={10} text={item.name} />
                    </Badge>
                  ))
                : "--"}
            </DescriptionItem>
            <DescriptionItem key="4" label="文件类型">
              {resource.contentType || "--"}
            </DescriptionItem>
            <DescriptionItem key="5" label="创建时间">
              {ymdhms(resource.createAt ?? "--")}
            </DescriptionItem>
            <DescriptionItem key="6" label="更新时间">
              {ymdhms(resource.updateAt ?? "--")}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardContent>
    </Card>
  );
}

export { ResourceDetail };
