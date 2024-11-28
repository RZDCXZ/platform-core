import { Injectable } from '@nestjs/common';

import { settings } from 'src/config';

const mqttScope = settings.mqtt.prefix;

@Injectable()
export class DeviceAuthService {
  buildAcl(deviceId: string) {
    return {
      pub: [
        `${mqttScope}device/${deviceId}/input_audio_stream`,
        `${mqttScope}device/${deviceId}/state`,
        `${mqttScope}device/${deviceId}/stats`,
      ],
      sub: [
        `${mqttScope}device/${deviceId}/output_audio_stream`,
        `${mqttScope}device/${deviceId}/command`,
      ],
    };
  }
}
