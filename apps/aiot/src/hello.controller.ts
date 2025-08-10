import { Controller, Get, Query } from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";

import { Public } from "@repo/shared-module/common/metadata";

class HealthCheckResult {
  @ApiProperty({
    name: "message",
    type: "string",
  })
  message: string;
}

class PingResult {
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
}

@Public()
@ApiTags("health")
@Controller()
export class HelloController {
  /**
   * health check
   */
  @ApiOperation({
    operationId: "hello",
    summary: "Retrieve hello message for health check.",
  })
  @ApiOkResponse({
    description: "Returns a health check result with a greeting message.",
    type: HealthCheckResult,
  })
  @Get("/hello")
  getHello(): HealthCheckResult {
    return { message: "Hello World!" };
  }

  @ApiOperation({ operationId: "ping" })
  @ApiOkResponse({
    description: "A ntp service.",
    type: PingResult,
  })
  @ApiQuery({
    name: "timestamp",
    type: "number",
    required: false,
  })
  @Get("/ping")
  ping(@Query("timestamp") timestamp?: number): PingResult {
    return {
      recv_at: Date.now(),
      send_at: Date.now(),
      ...(timestamp >= 0 && { timestamp }),
    };
  }
}
