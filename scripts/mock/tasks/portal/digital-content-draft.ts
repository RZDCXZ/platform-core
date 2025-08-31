import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createDigitalContentDraft,
  CreateDigitalContentDraftDto,
} from "@haivivi/portal-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
const limit = pLimit(settings.concurrency);

function generateMockLyrics(paragraphCount = 3, linesPerParagraph = 4): string {
  const paragraphs: string[] = [];
  for (let i = 0; i < paragraphCount; i++) {
    const lines: string[] = [];
    for (let j = 0; j < linesPerParagraph; j++) {
      lines.push(faker.lorem.sentence());
    }
    paragraphs.push(lines.join("\n"));
  }
  return paragraphs.join("\n\n");
}
export const cookDigitalContentDraft = async (count: number = 100) => {
  const durationMillisec = faker.number.int({ min: 0, max: 300000 });
  const cutPrefixMillisec = faker.number.int({
    min: 0,
    max: durationMillisec - 2,
  });
  const cutSuffixMillisec = faker.number.int({
    min: cutPrefixMillisec + 1,
    max: durationMillisec - 1,
  });
  await Promise.all(
    Array.from({ length: count }).map(() => limit(async () => {
      const dto: CreateDigitalContentDraftDto = {
        type: faker.helpers.arrayElement(["AUDIO_TRACK"]),
        title: faker.music.songName(),
        url: faker.helpers.arrayElement([
          "https://s3.z-aliyun-stage.36node.com/haivivi-dev/v23/resource/1752037587637_e275e394.mp3",
          "https://s3.z-aliyun-stage.36node.com/haivivi-dev/v23/resource/1752037643247_96ec93a9.mp3",
        ]),
        audioTrackMetadata: {
          title: faker.music.songName(),
          author: faker.person.fullName(),
          lyrics: generateMockLyrics(4, 5),
          genre: faker.helpers.arrayElement([
            "流行",
            "摇滚",
            "爵士",
            "古典",
            "电子",
            "民谣",
            "说唱",
            "乡村",
          ]),
          coverUrl: faker.image.url(),
          publishTime: faker.date.past().toISOString(),
          albumName: faker.music.songName(),
          cutPrefixMillisec,
          cutSuffixMillisec,
          durationMillisec,
        },
      };
      await createDigitalContentDraft({ body: dto });
    })),
  );
};
