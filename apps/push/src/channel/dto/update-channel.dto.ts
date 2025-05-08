import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateChannelDto } from "./create-channel.dto";
import { ChannelDoc } from "../entities/channel.entity";

export class UpdateChannelDto extends IntersectionType(
  PartialType(CreateChannelDto),
  PickType(ChannelDoc, ["updateBy"]),
) {}
