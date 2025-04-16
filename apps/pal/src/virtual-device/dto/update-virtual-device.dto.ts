import { IntersectionType, PartialType, PickType } from '@nestjs/swagger';

import { VirtualDevice } from '../entities/virtual-device.entity';

import { CreateVirtualDeviceDto } from './create-virtual-device.dto';

export class UpdateVirtualDeviceDto extends IntersectionType(
  PartialType(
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
      'chatSettings',
      'privacySettings',
    ] as const),
  ),
  PartialType(PickType(VirtualDevice, ['chatTopicId'] as const)),
) {}
