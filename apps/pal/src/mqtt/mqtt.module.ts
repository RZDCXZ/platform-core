import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";

import { settings } from "src/config";

import { MqttService } from "./mqtt.service";

@Module({
  imports: [
    ClientsModule.register([
      {
        name: "MQTT_CLIENT",
        transport: Transport.MQTT,
        options: {
          url: settings.mqtt.url,
          username: settings.mqtt.username,
          password: settings.mqtt.password,
        },
      },
    ]),
  ],
  providers: [MqttService],
  exports: [ClientsModule, MqttService],
})
export class MqttModule {}
