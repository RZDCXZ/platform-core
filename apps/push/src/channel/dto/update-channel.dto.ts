import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { ChannelDoc } from "../entities/channel.entity";

import { CreateChannelDto } from "./create-channel.dto";

export class UpdateChannelDto extends IntersectionType(
  PartialType(CreateChannelDto),
  PickType(ChannelDoc, ["updateBy"]),
) {}
