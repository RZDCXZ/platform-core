import { Module } from '@nestjs/common';

import { PmsClientModule } from 'src/pms-client';

import { WebsiteContentController } from './website-content.controller';
import { WebsiteContentService } from './website-content.service';

@Module({
  imports: [PmsClientModule],
  controllers: [WebsiteContentController],
  providers: [WebsiteContentService],
  exports: [WebsiteContentService],
})
export class WebsiteContentModule {}
