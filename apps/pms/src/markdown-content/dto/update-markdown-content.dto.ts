import { PartialType } from '@nestjs/swagger';

import { CreateMarkdownContentDto } from './create-markdown-content.dto';

export class UpdateMarkdownContentDto extends PartialType(
  CreateMarkdownContentDto,
) {}
