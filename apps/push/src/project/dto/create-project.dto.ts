import { OmitType } from '@nestjs/swagger';

import { ProjectDoc } from '../entities/project.entity';

export class CreateProjectDto extends OmitType(ProjectDoc, [
  'deleteAt',
  'createBy',
  'updateBy',
]) {}
