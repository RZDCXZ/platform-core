import { PickType } from "@nestjs/swagger";

import { MongoBaseDocWithSoftDelete } from "./mongo.entity";

export class BaseDeleteDto extends PickType(MongoBaseDocWithSoftDelete, [
  "deleteAt",
  "deleteBy",
]) {}
