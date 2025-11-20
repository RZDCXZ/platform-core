import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId } from "class-validator";

export class AddAlbumTrackDto {
  @ApiProperty({
    description: "Audio track id",
  })
  @IsMongoId()
  audioTrackId: string;
}

