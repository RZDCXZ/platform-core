import { PartialType } from "@nestjs/swagger";

import { CreateChatTopicDto } from "./create-chat-topic.dto";

export class UpdateChatTopicDto extends PartialType(CreateChatTopicDto) {}
