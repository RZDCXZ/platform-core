import { PartialType, PickType } from '@nestjs/swagger';

import { CreateVirtualDeviceDto } from './create-virtual-device.dto';

export class UpdateVirtualDeviceDto extends PartialType(
  PickType(CreateVirtualDeviceDto, [
    'characterId',
    'child',
    'avatar',
    'gender',
    'name',
    'presetPromptIds',
    'prompt',
    'story',
    'voiceId',
  ] as const),
) {}
