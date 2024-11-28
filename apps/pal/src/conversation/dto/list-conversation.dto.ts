import { OmitType } from '@nestjs/swagger';

import { ListDeviceLogQuery } from 'src/device-log/dto/list-device-log.dto';

export class ListConversationQuery extends OmitType(ListDeviceLogQuery, [
  'source',
]) {}
