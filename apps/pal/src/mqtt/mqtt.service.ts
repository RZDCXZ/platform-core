// src/mqtt/mqtt.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { connect, MqttClient } from "mqtt";

import { settings } from "src/config";

@Injectable()
export class MqttService implements OnModuleInit, OnModuleDestroy {
  private client: MqttClient;

  onModuleInit() {
    this.client = connect(settings.mqtt.url, {
      username: settings.mqtt.username,
      password: settings.mqtt.password,
    });

    this.client.on("connect", () => {
      // eslint-disable-next-line no-console -- for debugging
      console.log("[MQTT] Connected");
    });

    this.client.on("error", (err) => {
      console.error("[MQTT] Error:", err);
    });
  }

  publish(topic: string, message: any) {
    if (!this.client || !this.client.connected) {
      console.warn("[MQTT] Not connected");
      return;
    }

    const payload =
      typeof message === "string" ? message : JSON.stringify(message);
    this.client.publish(topic, payload, { qos: 1 });
  }

  onModuleDestroy() {
    if (this.client?.connected) {
      this.client.end();
    }
  }
}
