import dayjs from "@repo/ts-utils/dayjs";
import { ymdhms } from "@repo/ts-utils/helpers";
import { Badge } from "@repo/ui/badge";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@repo/ui/description";
import Image from "next/image";

import type { Character, Gender } from "@/features/character";
import { toGenderName } from "@/features/character/dto";

function CharacterInfo({ character }: { character?: Character }) {
  return (
    <div className="flex flex-col justify-start items-center w-full px-10 gap-6">
      <div className="w-full flex justify-start items-center gap-6">
        <Image
          alt="avatar"
          className="rounded-full"
          height={80}
          src={character?.avatar ?? ""}
          width={80}
        />
        <div className="flex flex-col justify-center items-start gap-4 text-[14px] leading-6">
          <div className="flex justify-start items-center gap-2">
            <span className="font-semibold text-black">
              {character?.name ?? "--"}
            </span>
            <div className="h-6 px-4 leading-6 text-[12px] rounded-[20px] bg-[#FFE0E1] text-[#F78E8E]">
              {character?.gender
                ? toGenderName(character.gender as Gender)
                : "--"}
            </div>
            <span>{`(ID:${character?.id ?? "--"})`}</span>
          </div>
          <div className="flex justify-start items-center gap-6">
            <span>预训练大模型: {character?.tunedLLM?.name ?? "--"}</span>
            <span>声音资源: {character?.voice?.name ?? "--"}</span>
          </div>
        </div>
      </div>

      <Description className="pl-4">
        <DescriptionContent className="grid-cols-1">
          <DescriptionItem label="角色介绍">
            {character?.intro ?? "--"}
          </DescriptionItem>
          <DescriptionItem label="角色设计者">
            {character?.designer?.name ?? "--"}
          </DescriptionItem>
          <DescriptionItem label="角色声音作者">
            {character?.voice?.voicer ?? "--"}
          </DescriptionItem>
          <DescriptionItem label="动画作者">
            {character?.animator?.name ?? "--"}
          </DescriptionItem>
          <DescriptionItem label="创建时间">
            {character?.createAt
              ? ymdhms(dayjs(character.createAt).toDate())
              : "--"}
          </DescriptionItem>
          <DescriptionItem label="更新时间">
            {character?.updateAt
              ? ymdhms(dayjs(character.updateAt).toDate())
              : "--"}
          </DescriptionItem>
          <DescriptionItem label="标签">
            {character?.tags?.length
              ? character.tags.map((tag, index) => (
                  <Badge
                    className="!text-base-content/80 mr-2"
                    key={`resource-${index + 1}`}
                    size="md"
                  >
                    {tag.name}
                  </Badge>
                ))
              : "--"}
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    </div>
  );
}

export { CharacterInfo };
