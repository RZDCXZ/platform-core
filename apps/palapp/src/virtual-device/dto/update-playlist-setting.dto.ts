import { PartialType, PickType } from "@nestjs/swagger";

import { PalAppPlaylist } from "../entities/playlist.entity";

export class PalAppUpdatePlaylistSettingDto extends PartialType(
  PickType(PalAppPlaylist, [
    "playOrder",
  ] as const),
) {}
