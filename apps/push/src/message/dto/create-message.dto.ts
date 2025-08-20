import { Prop } from "@nestjs/mongoose";
import { ApiProperty, OmitType, getSchemaPath } from "@nestjs/swagger";
import { IsAfterDate } from "@repo/shared-module/common/validate";
import { Expose, Type } from "class-transformer";
import {
  IsBoolean,
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  ValidateIf,
  ValidateNested,
} from "class-validator";

import {
  MessageDoc,
  MessageChannelConfig,
  SmsMsgChannelConfig,
  MktSmsMsgChannelConfig,
  EmailMsgChannelConfig,
  MktEmailMsgChannelConfig,
  AppMsgChannelConfig,
  InSiteMsgChannelConfig,
  MessageChannelConfigBase,
  ChannelType,
} from "../entities/message.entity";

export class CreateMessageDto extends OmitType(MessageDoc, [
  "project",
  "statusSummary",
  "messageStatus",
  "jobId",
  "updateBy",
  "deleteAt",
  "deleteBy",
  "channelConfig",
  "expiresAt",
  "scheduledAt",
]) {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "projectId" })
  @ApiProperty({ name: "projectId" })
  project!: string;

  /**
   * 是否发送状态，为 true 时发送消息，修改消息状态为 PENDING，为false时修改消息状态为 DRAFT，不发送消息
   */
  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({ description: "是否发送状态" })
  publish!: boolean;

  /**
   * 渠道信息配置
   */
  @IsNotEmpty()
  @ApiProperty({
    type: "array",
    oneOf: [
      { $ref: getSchemaPath(SmsMsgChannelConfig) },
      { $ref: getSchemaPath(MktSmsMsgChannelConfig) },
      { $ref: getSchemaPath(EmailMsgChannelConfig) },
      { $ref: getSchemaPath(MktEmailMsgChannelConfig) },
      { $ref: getSchemaPath(AppMsgChannelConfig) },
      { $ref: getSchemaPath(InSiteMsgChannelConfig) },
    ],
  })
  @Type(() => MessageChannelConfigBase, {
    discriminator: {
      property: "channelType",
      subTypes: [
        {
          value: SmsMsgChannelConfig,
          name: ChannelType.SMS,
        },
        {
          value: MktSmsMsgChannelConfig,
          name: ChannelType.MKTSMS,
        },
        {
          value: EmailMsgChannelConfig,
          name: ChannelType.EMAIL,
        },
        {
          value: MktEmailMsgChannelConfig,
          name: ChannelType.MKTEMAIL,
        },
        {
          value: AppMsgChannelConfig,
          name: ChannelType.APPPUSH,
        },
        {
          value: InSiteMsgChannelConfig,
          name: ChannelType.INSITE,
        },
      ],
    },
    keepDiscriminatorProperty: true,
  })
  @ValidateIf((o) => o.publish === true)
  @ValidateNested()
  channelConfig!: MessageChannelConfig[];

  /**
   * 消息过期时间
   */
  @ValidateIf((o) => o.publish === true)
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @IsAfterDate()
  @IsAfterDate("scheduledAt")
  expiresAt?: Date;

  /**
   * 计划发送时间，为空则立即发送
   */
  @ValidateIf((o) => o.publish === true)
  @IsOptional()
  @IsDate()
  @IsAfterDate()
  @Type(() => Date)
  @IsAfterDate()
  @Prop()
  scheduledAt?: Date;
}
