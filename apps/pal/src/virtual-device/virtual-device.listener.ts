import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ClientProxy } from '@nestjs/microservices';

import {
  EVENT_VIRTUAL_DEVICE_CREATED,
  EVENT_VIRTUAL_DEVICE_DELETED,
  EVENT_VIRTUAL_DEVICE_UPDATED,
} from 'src/config/constants';
import { settings } from 'src/config/settings';

import {
  VirtualDeviceCreatedEvent,
  VirtualDeviceDeletedEvent,
  VirtualDeviceUpdatedEvent,
} from './virtual-device.events';

@Injectable()
export class VirtualDeviceListener {
  constructor(@Inject('MQTT_CLIENT') private readonly client: ClientProxy) {}

  private readonly enabled = settings.mqtt.virtualDeviceModified.enabled;
  private readonly topic = settings.mqtt.virtualDeviceModified.topic;
  private readonly group = settings.mqtt.group;
  private readonly prefix = settings.mqtt.prefix;

  @OnEvent(EVENT_VIRTUAL_DEVICE_CREATED)
  handleVirtualDeviceCreatedEvent(event: VirtualDeviceCreatedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        virtualDevice: {
          created: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_VIRTUAL_DEVICE_UPDATED)
  handleVirtualDeviceUpdatedEvent(event: VirtualDeviceUpdatedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        virtualDevice: {
          updated: [event.data.id],
        },
      });
    }
  }

  @OnEvent(EVENT_VIRTUAL_DEVICE_DELETED)
  handleVirtualDeviceDeletedEvent(event: VirtualDeviceDeletedEvent) {
    if (this.enabled) {
      this.client.emit(`${this.group}/${this.prefix}${this.topic}`, {
        virtualDevice: {
          deleted: [event.id],
        },
      });
    }
  }
}
