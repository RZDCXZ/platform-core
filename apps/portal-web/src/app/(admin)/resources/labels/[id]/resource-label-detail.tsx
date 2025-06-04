"use client";

import { ymdhms } from "@repo/ts-utils/helpers";

import { ColorPicker } from "@/components/color-picker";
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
    <Card className="border-border w-[360px] rounded border-[0.5px] p-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
      <CardContent className="px-0">
        <Description>
          <DescriptionContent>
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
                <ColorPicker readonly showText value={resourceLabel.color} />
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
