import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ClientProxy } from '@nestjs/microservices';

import {
  EVENT_CHARACTER_CREATED,
  EVENT_CHARACTER_DELETED,
  EVENT_CHARACTER_UPDATED,
} from 'src/config/constants';
import { settings } from 'src/config/settings';

import {
  CharacterCreatedEvent,
  CharacterDeletedEvent,
  CharacterUpdatedEvent,
} from './character.events';

@Injectable()
export class CharacterListener {
  constructor(@Inject('MQTT_CLIENT') private readonly client: ClientProxy) {}

  private readonly enabled = settings.mqtt.characterModified.enabled;
  private readonly topic = settings.mqtt.characterModified.topic;
  private readonly group = settings.mqtt.group;
  private readonly prefix = settings.mqtt.prefix;

  @OnEvent(EVENT_CHARACTER_CREATED)
  handleCharacterCreatedEvent(event: CharacterCreatedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        character: {
          created: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_CHARACTER_UPDATED)
  handleCharacterUpdatedEvent(event: CharacterUpdatedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        character: {
          updated: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_CHARACTER_DELETED)
  handleCharacterDeletedEvent(event: CharacterDeletedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        character: {
          deleted: [event.id],
        },
      });
    }
  }
}
