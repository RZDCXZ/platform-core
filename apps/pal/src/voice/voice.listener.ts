import { Injectable } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";

import {
  EVENT_VOICE_CREATED,
  EVENT_VOICE_DELETED,
  EVENT_VOICE_UPDATED,
} from "src/config/constants";
import { settings } from "src/config/settings";
import { MqttService } from "src/mqtt/mqtt.service";

import {
  VoiceCreatedEvent,
  VoiceDeletedEvent,
  VoiceUpdatedEvent,
} from "./voice.events";

@Injectable()
export class VoiceListener {
  constructor(private readonly mqttService: MqttService) {}

  private readonly enabled = settings.mqtt.voiceModified.enabled;
  private readonly topic = settings.mqtt.voiceModified.topic;
  private readonly prefix = settings.mqtt.prefix;

  @OnEvent(EVENT_VOICE_CREATED)
  handleVoiceCreatedEvent(event: VoiceCreatedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        voice: {
          created: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_VOICE_UPDATED)
  handleVoiceUpdatedEvent(event: VoiceUpdatedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        voice: {
          updated: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_VOICE_DELETED)
  handleVoiceDeletedEvent(event: VoiceDeletedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        voice: {
          deleted: [event.id],
        },
      });
    }
  }
}
