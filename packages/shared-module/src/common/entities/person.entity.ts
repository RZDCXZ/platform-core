import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class Person {
  /**
   * 姓名
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
    description: "姓名",
    required: true,
  })
  name!: string;

  /**
   * 头像
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
    description: "头像",
    required: true,
  })
  avatar!: string;
}
