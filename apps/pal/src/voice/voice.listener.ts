import { Inject, Injectable } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import { ClientProxy } from "@nestjs/microservices";

import {
  EVENT_VOICE_CREATED,
  EVENT_VOICE_DELETED,
  EVENT_VOICE_UPDATED,
} from "src/config/constants";
import { settings } from "src/config/settings";

import {
  VoiceCreatedEvent,
  VoiceDeletedEvent,
  VoiceUpdatedEvent,
} from "./voice.events";

@Injectable()
export class VoiceListener {
  constructor(@Inject("MQTT_CLIENT") private readonly client: ClientProxy) {}

  private readonly enabled = settings.mqtt.voiceModified.enabled;
  private readonly topic = settings.mqtt.voiceModified.topic;
  private readonly group = settings.mqtt.group;
  private readonly prefix = settings.mqtt.prefix;

  @OnEvent(EVENT_VOICE_CREATED)
  handleVoiceCreatedEvent(event: VoiceCreatedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        voice: {
          created: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_VOICE_UPDATED)
  handleVoiceUpdatedEvent(event: VoiceUpdatedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        voice: {
          updated: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_VOICE_DELETED)
  handleVoiceDeletedEvent(event: VoiceDeletedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        voice: {
          deleted: [event.id],
        },
      });
    }
  }
}
