import dayjs from "@repo/ts-utils/dayjs";
import { ymdhms } from "@repo/ts-utils/helpers";
import Image from "next/image";

import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Badge } from "@/components/ui/badge";
import type { Character } from "@/features/character";
import { toGenderName } from "@/features/character/dto";

function CharacterInfo({ character }: { character?: Character }) {
  return (
    <div className="flex flex-col items-start gap-6 self-stretch p-5 pt-3">
      <div className="flex w-full items-center gap-6">
        <Image
          alt="avatar"
          className="h-20 w-20 rounded-full"
          height={80}
          src={character?.avatar ?? ""}
          width={80}
        />
        <div className="flex flex-col items-start gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg font-medium leading-7">
              {character?.name ?? "--"}
            </span>
            {character?.gender ? (
              <span className="flex h-6 items-center gap-1.5 rounded bg-sky-400/10 px-3 text-sm leading-tight text-sky-400">
                {toGenderName(character.gender)}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-6 text-xs leading-4">
            <span>预训练大模型：{character?.tunedLLM?.name ?? "--"}</span>
            <span>声音资源：{character?.voice?.name ?? "--"}</span>
          </div>
          <span className="text-foreground/40 text-xs leading-4">
            ID：{character?.id ?? "--"}
          </span>
        </div>
      </div>
      <div className="bg-foreground/20 h-[0.5px] self-stretch" />
      <Description className="self-stretch">
        <DescriptionContent className="grid-cols-1 gap-6">
          <DescriptionItem label="角色介绍">
            {character?.intro ?? "--"}
          </DescriptionItem>
          <div className="flex w-full gap-6">
            <DescriptionItem label="角色设计者" className="flex-1">
              {character?.designer?.name ?? "--"}
            </DescriptionItem>
            <DescriptionItem label="角色声音作者" className="flex-1">
              {character?.voice?.voicer ?? "--"}
            </DescriptionItem>
          </div>
          <DescriptionItem label="动画作者" className="flex-1">
            {character?.animator?.name ?? "--"}
          </DescriptionItem>
          <div className="flex w-full gap-6">
            <DescriptionItem label="创建时间" className="flex-1">
              {character?.createAt
                ? ymdhms(dayjs(character.createAt).toDate())
                : "--"}
            </DescriptionItem>
            <DescriptionItem label="更新时间" className="flex-1">
              {character?.updateAt
                ? ymdhms(dayjs(character.updateAt).toDate())
                : "--"}
            </DescriptionItem>
          </div>
          <DescriptionItem label="标签">
            <div className="flex flex-wrap gap-2">
              {character?.tags?.length
                ? character.tags.map((tag, index) => (
                    <Badge
                      key={`resource-${index + 1}`}
                      style={{
                        color: tag.color,
                        backgroundColor: `${tag.color}1A`,
                      }}
                      className="flex h-6 items-center gap-1.5 rounded px-3 text-sm leading-tight"
                    >
                      {tag.name}
                    </Badge>
                  ))
                : "--"}
            </div>
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </div>
  );
}

export { CharacterInfo };
