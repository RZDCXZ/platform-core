import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";

import { settings } from "src/config";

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
  exports: [ClientsModule],
})
export class MqttModule {}
