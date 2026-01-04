import { Injectable } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";

import { settings } from "src/config";
import {
  EVENT_PLAYLIST_CREATED,
  EVENT_PLAYLIST_DELETED,
  EVENT_PLAYLIST_UPDATED,
} from "src/config/constants";
import { MqttService } from "src/mqtt/mqtt.service";

import {
  PlaylistCreatedEvent,
  PlaylistDeletedEvent,
  PlaylistUpdatedEvent,
} from "./playlist.events";

@Injectable()
export class PlaylistListener {
  constructor(private readonly mqttService: MqttService) {}

  private readonly enabled = settings.mqtt.playlistModified.enabled;
  private readonly topic = settings.mqtt.playlistModified.topic;
  private readonly prefix = settings.mqtt.prefix;

  @OnEvent(EVENT_PLAYLIST_CREATED)
  handlePlaylistCreatedEvent(event: PlaylistCreatedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        playlist: {
          created: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_PLAYLIST_UPDATED)
  handlePlaylistUpdatedEvent(event: PlaylistUpdatedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        playlist: {
          updated: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_PLAYLIST_DELETED)
  handlePlaylistDeletedEvent(event: PlaylistDeletedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        playlist: {
          deleted: [event.id],
        },
      });
    }
  }
}
