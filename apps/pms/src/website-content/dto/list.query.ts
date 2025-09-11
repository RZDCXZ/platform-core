import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";

import { WebsiteContentStatus } from "../entities/website-content.entity";

export class ListWebsiteContentQuery {
  @IsOptional()
  @IsEnum(WebsiteContentStatus)
  @ApiProperty({
    enum: WebsiteContentStatus,
    enumName: "WebsiteContentStatus",
    required: false,
    description: "内容状态",
  })
  status?: WebsiteContentStatus;
}
