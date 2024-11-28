import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class AgentState {
  /**
   * 心跳时间 int64 milliseconds since Unix epoch
   */
  @ApiProperty({
    name: 'beatAt',
    type: 'number',
    format: 'epoch-millis',
  })
  @IsInt()
  beatAt?: number;
}
