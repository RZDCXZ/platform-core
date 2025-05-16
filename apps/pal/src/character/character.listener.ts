import { Injectable } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";

import {
  EVENT_CHARACTER_CREATED,
  EVENT_CHARACTER_DELETED,
  EVENT_CHARACTER_UPDATED,
} from "src/config/constants";
import { settings } from "src/config/settings";
import { MqttService } from "src/mqtt/mqtt.service";

import {
  CharacterCreatedEvent,
  CharacterDeletedEvent,
  CharacterUpdatedEvent,
} from "./character.events";

@Injectable()
export class CharacterListener {
  constructor(private readonly mqttService: MqttService) {}

  private readonly enabled = settings.mqtt.characterModified.enabled;
  private readonly topic = settings.mqtt.characterModified.topic;
  private readonly prefix = settings.mqtt.prefix;

  @OnEvent(EVENT_CHARACTER_CREATED)
  handleCharacterCreatedEvent(event: CharacterCreatedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        character: {
          created: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_CHARACTER_UPDATED)
  handleCharacterUpdatedEvent(event: CharacterUpdatedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        character: {
          updated: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_CHARACTER_DELETED)
  handleCharacterDeletedEvent(event: CharacterDeletedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        character: {
          deleted: [event.id],
        },
      });
    }
  }
}
