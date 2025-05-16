import { Injectable } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";

import {
  EVENT_VIRTUAL_DEVICE_CREATED,
  EVENT_VIRTUAL_DEVICE_DELETED,
  EVENT_VIRTUAL_DEVICE_UPDATED,
} from "src/config/constants";
import { settings } from "src/config/settings";
import { MqttService } from "src/mqtt/mqtt.service";

import {
  VirtualDeviceCreatedEvent,
  VirtualDeviceDeletedEvent,
  VirtualDeviceUpdatedEvent,
} from "./virtual-device.events";

@Injectable()
export class VirtualDeviceListener {
  constructor(private readonly mqttService: MqttService) {}

  private readonly enabled = settings.mqtt.virtualDeviceModified.enabled;
  private readonly topic = settings.mqtt.virtualDeviceModified.topic;
  private readonly prefix = settings.mqtt.prefix;

  @OnEvent(EVENT_VIRTUAL_DEVICE_CREATED)
  handleVirtualDeviceCreatedEvent(event: VirtualDeviceCreatedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        virtualDevice: {
          created: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_VIRTUAL_DEVICE_UPDATED)
  handleVirtualDeviceUpdatedEvent(event: VirtualDeviceUpdatedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        virtualDevice: {
          updated: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_VIRTUAL_DEVICE_DELETED)
  handleVirtualDeviceDeletedEvent(event: VirtualDeviceDeletedEvent) {
    if (this.enabled) {
      this.mqttService.publish(`${this.prefix}${this.topic}`, {
        virtualDevice: {
          deleted: [event.id],
        },
      });
    }
  }
}
