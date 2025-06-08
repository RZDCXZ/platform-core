"use client";

import { toFriendlyTimeFormat } from "@repo/ts-utils/helpers";
import { PackageOpen } from "lucide-react";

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
        <DescriptionTitle
          className="bg-card text-foreground/60 border-border mb-0 border-b px-5 py-4"
          title="角色信息"
        />
        {virtualDeviceWithChar ? (
          <DescriptionContent className="gap-26 flex h-[300px] p-5">
            <div className="flex flex-col gap-6">
              <DescriptionItem label="角色">
                {virtualDeviceWithChar.character?.name || "--"}
              </DescriptionItem>
              <DescriptionItem label="创建时间">
                {virtualDeviceWithChar.createAt
                  ? toFriendlyTimeFormat(virtualDeviceWithChar.createAt)
                  : "--"}
              </DescriptionItem>
              <DescriptionItem label="儿童信息">
                {virtualDeviceWithChar.child?.name ? "有" : "--"}
              </DescriptionItem>
              <DescriptionItem label="预设提示词">
                {/* eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- virtualDeviceWithChar 可能为空对象 */}
                {virtualDeviceWithChar?.presetPrompts?.length > 0 ? "有" : "--"}
              </DescriptionItem>
            </div>
            <div className="flex flex-col gap-6">
              <DescriptionItem label="绑定时间">
                {virtualDeviceWithChar.bindAt
                  ? toFriendlyTimeFormat(virtualDeviceWithChar.bindAt)
                  : "--"}
              </DescriptionItem>
              <DescriptionItem label="上次修改时间">
                {virtualDeviceWithChar.updateAt
                  ? toFriendlyTimeFormat(virtualDeviceWithChar.updateAt)
                  : "--"}
              </DescriptionItem>
              <DescriptionItem label="声音">
                {virtualDeviceWithChar.character?.voice?.voicer || "--"}
              </DescriptionItem>
              <DescriptionItem label="自定义提示词">
                {virtualDeviceWithChar.prompt ? "有" : "--"}
              </DescriptionItem>
            </div>
          </DescriptionContent>
        ) : (
          <div className="text-foreground/60 gap-4.5 min-h-50 flex flex-col items-center justify-center">
            <PackageOpen size={24} />
            暂无数据
          </div>
        )}
      </Description>
    </ContentCard>
  );
}

export { CharacterCard };
