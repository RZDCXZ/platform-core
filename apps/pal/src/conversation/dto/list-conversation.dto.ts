import { OmitType } from "@nestjs/swagger";

import { ListDeviceLogByTimelineQuery } from "src/device-log/dto/list-device-log-by-timeline.dto";

export class ListConversationQuery extends OmitType(
  ListDeviceLogByTimelineQuery,
  ["source"],
) {}
