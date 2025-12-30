import {
  IsNotEmpty,
} from "class-validator";

import { IsUTCDate } from "../validators/is-utc-date.validator";

export class FixGearEventsPointsDto {
  /**
   * 开始时间（必须为 UTC 时间，格式如：2024-01-01T00:00:00.000Z）
   */
  @IsNotEmpty()
  @IsUTCDate()
  start: string;

  /**
   * 结束时间（必须为 UTC 时间，格式如：2024-01-01T00:00:00.000Z）
   */
  @IsNotEmpty()
  @IsUTCDate()
  end: string;
}
