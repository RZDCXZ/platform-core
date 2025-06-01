import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

export enum UftOwnershipChangedType {
  /**
   * 铸造
   */
  MINT = "MINT",
  /**
   * 销毁
   */
  DESTROYED = "DESTROYED",
  /**
   * 开始转移
   */
  TRANSFERRING = "TRANSFERRING",
  /**
   *  转移撤回
   */
  TRANSFER_WITHDRAWN = "TRANSFER_WITHDRAWN",
  /**
   *  转移拒绝
   */
  TRANSFER_REJECT = "TRANSFER_REJECT",
  /**
   *  已转移
   */
  TRANSFERED = "TRANSFERED",
}

export class DeviceLogPayloadUftChaned {
  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(UftOwnershipChangedType)
  @ApiProperty({
    enum: UftOwnershipChangedType,
    enumName: "UftOwnershipChangedType",
  })
  type: string;

  /**
   * 拥有者 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  owner: string;

  /**
   * 拥有者 Pal ID
   */
  @IsOptional()
  @IsMongoId()
  ownerPalId?: string;

  /**
   * 接收方 ID
   */
  @IsOptional()
  @IsMongoId()
  recipient?: string;

  /**
   * 接收方 Pal ID
   */
  @IsOptional()
  @IsMongoId()
  recipientPalId?: string;
}
