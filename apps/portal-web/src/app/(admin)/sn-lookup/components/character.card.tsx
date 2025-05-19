"use client";

import { toFriendlyTimeFormat } from "@repo/ts-utils/helpers";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
  DescriptionTitle,
} from "@/components/description";
import type { VirtualDeviceWithChar } from "@/features/virtual-devices";

import { ContentCard } from "./content.card";

function CharacterCard({
  virtualDeviceWithChar,
}: {
  virtualDeviceWithChar: VirtualDeviceWithChar | undefined;
}) {
  return (
    <ContentCard>
      <Description>
        <DescriptionTitle title="角色信息" />
        {virtualDeviceWithChar ? (
          <DescriptionContent>
            <DescriptionItem label="角色">
              {virtualDeviceWithChar.character?.name || "--"}
            </DescriptionItem>
            <DescriptionItem label="绑定时间">
              {virtualDeviceWithChar.bindAt
                ? toFriendlyTimeFormat(virtualDeviceWithChar.bindAt)
                : "--"}
            </DescriptionItem>
            <DescriptionItem label="创建时间">
              {virtualDeviceWithChar.createAt
                ? toFriendlyTimeFormat(virtualDeviceWithChar.createAt)
                : "--"}
            </DescriptionItem>
            <DescriptionItem label="上次修改时间">
              {virtualDeviceWithChar.updateAt
                ? toFriendlyTimeFormat(virtualDeviceWithChar.updateAt)
                : "--"}
            </DescriptionItem>
            <DescriptionItem label="儿童信息">
              {virtualDeviceWithChar.child?.name ? "有" : "--"}
            </DescriptionItem>
            <DescriptionItem label="声音">
              {virtualDeviceWithChar.character?.voice?.voicer || "--"}
            </DescriptionItem>
            <DescriptionItem label="预设提示词">
              {/* eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- virtualDeviceWithChar 可能为空对象 */}
              {virtualDeviceWithChar?.presetPrompts?.length > 0 ? "有" : "--"}
            </DescriptionItem>
            <DescriptionItem label="自定义提示词">
              {virtualDeviceWithChar.prompt ? "有" : "--"}
            </DescriptionItem>
          </DescriptionContent>
        ) : (
          <div className="flex min-h-40 items-center justify-center">
            无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { CharacterCard };
