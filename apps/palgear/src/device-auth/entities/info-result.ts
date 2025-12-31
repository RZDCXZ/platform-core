import { ApiProperty } from "@nestjs/swagger";

export class InfoResult {
  @ApiProperty({
    name: "nickname",
    type: "string",
    description: "virtual device name (child's name + virtual name)",
  })
  nickname: string;

  @ApiProperty({
    name: "avatar",
    type: "string",
  })
  avatar: string;

  @ApiProperty({
    name: "username",
    type: "string",
  })
  username: string;
}
