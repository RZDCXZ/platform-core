import { OmitType } from "@nestjs/swagger";

import { ListAccessPolicyQuery } from "src/access-policy/dto/list-access-policy.dto";

export class ListAlbumTrackQuery extends OmitType(ListAccessPolicyQuery, [
  "scopes",
  "resourceType",
  "populate",
  "resource",
] as const) {}
