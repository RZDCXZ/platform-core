import { IsMongoId, IsNotEmpty } from "class-validator";

export class PalAppPlayPodcastDto {
  @IsNotEmpty()
  @IsMongoId()
  podcastId!: string;
}
