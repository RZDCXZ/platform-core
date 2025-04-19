import { PickType } from "@nestjs/swagger";

import { MongoBaseDoc } from "src/mongo";

export class BaseDeleteDto extends PickType(MongoBaseDoc, [
  "deleteAt",
  "deleteBy",
]) {}
