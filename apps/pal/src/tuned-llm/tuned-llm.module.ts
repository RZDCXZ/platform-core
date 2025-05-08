import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { TunedLLM, TunedLLMSchema } from "./entities/tuned-llm.entity";
import { TunedLLMController } from "./tuned-llm.controller";
import { TunedLLMService } from "./tuned-llm.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: TunedLLM.name,
        schema: TunedLLMSchema,
      },
    ]),
  ],
  controllers: [TunedLLMController],
  providers: [TunedLLMService],
  exports: [TunedLLMService],
})
export class TunedLLMModule {}
