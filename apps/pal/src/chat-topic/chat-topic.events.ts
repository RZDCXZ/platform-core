import { ChatTopic } from './entities/chat-topic.entity';

export class ChatTopicCreatedEvent {
  constructor(public readonly data: ChatTopic) {}
}

export class ChatTopicUpdatedEvent {
  constructor(public readonly data: ChatTopic) {}
}

export class ChatTopicDeletedEvent {
  constructor(public readonly id: string) {}
}
