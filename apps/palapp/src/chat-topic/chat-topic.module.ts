import { Module } from '@nestjs/common';

import { PalClientModule } from 'src/pal-client';

import { ChatTopicController } from './chat-topic.controller';
import { ChatTopicService } from './chat-topic.service';
@Module({
  imports: [PalClientModule],
  controllers: [ChatTopicController],
  providers: [ChatTopicService],
  exports: [ChatTopicService],
})
export class ChatTopicModule {}
