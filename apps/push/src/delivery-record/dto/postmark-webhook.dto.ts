import { IsBoolean, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class PostmarkWebhookDto {
  @IsString()
  @IsNotEmpty()
  RecordType!: string;

  @IsString()
  @IsNotEmpty()
  MessageStream!: string;

  @IsOptional()
  @IsBoolean()
  FirstOpen?: boolean;

  @IsString()
  @IsNotEmpty()
  MessageID!: string;

  @IsNotEmpty()
  ReceivedAt!: string;

  @IsString()
  @IsNotEmpty()
  Tag!: string;

  @IsString()
  @IsNotEmpty()
  Recipient!: string;
}
