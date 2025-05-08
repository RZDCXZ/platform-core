import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  MarkdownContent,
  MarkdownContentSchema,
} from "./entities/markdown-content.entity";
import { MarkdownContentController } from "./markdown-content.controller";
import { MarkdownContentService } from "./markdown-content.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: MarkdownContent.name,
        schema: MarkdownContentSchema,
      },
    ]),
  ],
  controllers: [MarkdownContentController],
  providers: [MarkdownContentService],
  exports: [MarkdownContentService],
})
export class MarkdownContentModule {}
