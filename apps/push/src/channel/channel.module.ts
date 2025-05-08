import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { ProjectModule } from "src/project/project.module";
import { ProviderModule } from "src/provider/provider.module";

import { ChannelController } from "./channel.controller";
import { ChannelService } from "./channel.service";
import { Channel, ChannelSchema } from "./entities/channel.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Channel.name,
        schema: ChannelSchema,
      },
    ]),
    ProjectModule,
    ProviderModule,
  ],
  controllers: [ChannelController],
  providers: [ChannelService],
  exports: [ChannelService],
})
export class ChannelModule {}
