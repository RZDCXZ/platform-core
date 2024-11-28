import { ApiProperty } from '@nestjs/swagger';

export class GearCountByScopeResult {
  @ApiProperty({
    description: 'User scope associated with the gears',
    example: 'admin',
  })
  userScope: string;

  @ApiProperty({
    description: 'Number of gears under the specified user scope',
    example: 15,
  })
  count: number;
}
