import type { Tag } from "./type";
import type { Tag as BaseTag } from "@haivivi/pal-sdk-ts-fetch";

export function toTag(tag: BaseTag): Tag {
  return {
    id: tag.id,
    name: tag.name,
    color: tag.color,
    createAt: tag.createAt,
    updateAt: tag.updateAt,
  };
}
