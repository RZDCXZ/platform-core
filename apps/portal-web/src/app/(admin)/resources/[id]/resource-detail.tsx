"use client";
import { ymdhms } from "@repo/ts-utils/helpers";
import { Badge } from "@repo/ui/badge";
import { Card, CardBody } from "@repo/ui/cards";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@repo/ui/description";
import { FilePreview } from "@repo/ui/file-preview";

import type { Resource } from "@/features/resource";

function ResourceDetail({ resource }: { resource: Resource }) {
  return (
    <Card>
      <CardBody className="!grid !gap-6 lg:grid-cols-1">
        <Description>
          <DescriptionContent className="lg:grid-cols-1">
            <DescriptionItem key="1" label="资源 ID:">
              {resource.id || "--"}
            </DescriptionItem>
            <DescriptionItem key="key" label="资源 KEY:">
              {resource.key || "--"}
            </DescriptionItem>
            <DescriptionItem key="2" label="内容:">
              {resource.url ? (
                <FilePreview file={resource.url} />
              ) : (
                <p className="text-base-content/80 text-sm">暂无</p>
              )}
            </DescriptionItem>
            <DescriptionItem key="3" label="标签:">
              {resource.labels?.length
                ? resource.labels.map((item, index) => (
                    <Badge
                      className="!text-base-content/80 mr-2"
                      key={`resource-${index + 1}`}
                      size="md"
                    >
                      {item.name}
                    </Badge>
                  ))
                : "--"}
            </DescriptionItem>
            <DescriptionItem key="4" label="文件类型:">
              {resource.contentType || "--"}
            </DescriptionItem>
            <DescriptionItem key="5" label="创建时间:">
              {ymdhms(resource.createAt ?? "--")}
            </DescriptionItem>
            <DescriptionItem key="6" label="更新时间:">
              {ymdhms(resource.updateAt ?? "--")}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardBody>
    </Card>
  );
}

export { ResourceDetail };
