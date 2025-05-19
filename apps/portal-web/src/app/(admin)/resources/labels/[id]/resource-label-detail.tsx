"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { ColorPicker } from "@repo/ui/color-picker";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Card, CardContent } from "@/components/ui/card";
import type { ResourceLabel } from "@/features/resource-label/types";

interface ResourceLabelProps {
  resourceLabel: ResourceLabel;
}

export function ResourceLabelDetail({ resourceLabel }: ResourceLabelProps) {
  return (
    <Card>
      <CardContent className="!grid !gap-6 lg:grid-cols-1">
        <Description>
          <DescriptionContent className="lg:grid-cols-1">
            <DescriptionItem key="key" label="标签 Key:">
              {resourceLabel.key || "--"}
            </DescriptionItem>
            <DescriptionItem key="description" label="标签描述:">
              {resourceLabel.description || "--"}
            </DescriptionItem>
            <DescriptionItem key="id" label="标签 ID:">
              {resourceLabel.id || "--"}
            </DescriptionItem>
            {resourceLabel.color ? (
              <DescriptionItem key="color" label="标签颜色:">
                <ColorPicker
                  bordered={false}
                  readonly
                  showText
                  size="sm"
                  value={resourceLabel.color}
                />
              </DescriptionItem>
            ) : null}
            <DescriptionItem key="createAt" label="创建时间:">
              {ymdhms(resourceLabel.createAt ?? "--")}
            </DescriptionItem>
            <DescriptionItem key="updateAt" label="更新时间:">
              {ymdhms(resourceLabel.updateAt ?? "--")}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardContent>
    </Card>
  );
}
