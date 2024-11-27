import { Controller, Delete, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';

import { MocksService } from './mocks.service';

@ApiTags('mocks')
@ApiBearerAuth()
@Controller('mocks')
export class MocksController {
  constructor(private readonly mocksService: MocksService) {}
  /**
   * clear collections
   */
  @ApiNoContentResponse({ description: 'No content.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('clear')
  async clear() {
    await this.mocksService.clear();
  }
}
