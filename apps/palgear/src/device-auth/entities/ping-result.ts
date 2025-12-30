import { ApiProperty } from "@nestjs/swagger";

export class PingResult {
  @ApiProperty({
    name: "timestamp",
    type: "number",
    format: "epoch-millis",
  })
  timestamp?: number;

  @ApiProperty({
    name: "recv_at",
    type: "number",
    format: "epoch-millis",
  })
  recv_at: number;

  @ApiProperty({
    name: "send_at",
    type: "number",
    format: "epoch-millis",
  })
  send_at: number;

  @ApiProperty({
    name: "utc_offset_sec",
    type: "number",
    description: "所在时区相对于 UTC 的偏移量 (秒), 如 +8小时为 28800",
  })
  utc_offset_sec: number;
}
