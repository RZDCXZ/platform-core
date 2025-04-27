import { OmitType } from "@nestjs/swagger";

import { ListNamespaceQuery } from "./list-namespace.dto";

export class CountNamespaceDto extends OmitType(ListNamespaceQuery, [
  "_sort",
  "_limit",
  "_offset",
] as const) {}
