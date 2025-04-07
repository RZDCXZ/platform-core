import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ClientProxy } from '@nestjs/microservices';

import {
  EVENT_CHAT_TOPIC_CREATED,
  EVENT_CHAT_TOPIC_DELETED,
  EVENT_CHAT_TOPIC_UPDATED,
} from 'src/config/constants';
import { settings } from 'src/config/settings';

import {
  ChatTopicCreatedEvent,
  ChatTopicDeletedEvent,
  ChatTopicUpdatedEvent,
} from './chat-topic.events';

@Injectable()
export class ChatTopicListener {
  constructor(@Inject('MQTT_CLIENT') private readonly client: ClientProxy) {}

  private readonly enabled = settings.mqtt.chatTopicModified.enabled;
  private readonly topic = settings.mqtt.chatTopicModified.topic;
  private readonly group = settings.mqtt.group;
  private readonly prefix = settings.mqtt.prefix;

  @OnEvent(EVENT_CHAT_TOPIC_CREATED)
  handleChatTopicCreatedEvent(event: ChatTopicCreatedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        chatTopic: {
          created: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_CHAT_TOPIC_UPDATED)
  handleChatTopicUpdatedEvent(event: ChatTopicUpdatedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        chatTopic: {
          updated: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_CHAT_TOPIC_DELETED)
  handleChatTopicDeletedEvent(event: ChatTopicDeletedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        chatTopic: {
          deleted: [event.id],
        },
      });
    }
  }
}
