import { ApiProperty } from '@nestjs/swagger';

export class PingResult {
  @ApiProperty({
    name: 'timestamp',
    type: 'number',
    format: 'epoch-millis',
  })
  timestamp?: number;

  @ApiProperty({
    name: 'recv_at',
    type: 'number',
    format: 'epoch-millis',
  })
  recv_at: number;

  @ApiProperty({
    name: 'send_at',
    type: 'number',
    format: 'epoch-millis',
  })
  send_at: number;
}
