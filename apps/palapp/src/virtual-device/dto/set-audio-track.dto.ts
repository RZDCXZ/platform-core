import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsMongoId, IsOptional } from "class-validator";

export class SetAudioTrackDto {
  /**
   * Audio track ID
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({
    description: "Audio track ID",
  })
  audioTrackId?: string;

  /**
   * 上一首
   */
  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    description: "上一首",
  })
  prev?: boolean;

  /**
   * 下一首
   */
  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    description: "下一首",
  })
  next?: boolean;

  /**
   * 随机播放
   */
  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    description: "随机播放",
  })
  random?: boolean;
}
