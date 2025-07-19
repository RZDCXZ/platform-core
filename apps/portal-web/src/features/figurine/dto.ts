import { type Figurine } from "./types";

import type { Figurine as BaseFigurine } from "@haivivi/pal-sdk-ts-fetch";

export const toFigurine = (figurine: BaseFigurine): Figurine => ({
  id: figurine.id,
  name: figurine.name,
  figure: figurine.figure,
  cover: figurine.cover,
  avatar: figurine.avatar,
  createAt: figurine.createAt,
  updateAt: figurine.updateAt,
  createBy: figurine.createBy,
  updateBy: figurine.updateBy,
  character: figurine.character,
});
