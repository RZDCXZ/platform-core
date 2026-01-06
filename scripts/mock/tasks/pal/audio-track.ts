import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createAudioTrack,
  CreateAudioTrackDto,
} from "@haivivi/pal-sdk-ts-fetch";
import pLimit from "p-limit";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

function generateMockLyrics(paragraphCount = 4, linesPerParagraph = 4): string {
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

export const cookAudioTracks = async (count: number = 100) => {
  await Promise.all(
    Array.from({ length: count }).map(() =>
      limit(async () => {
        const durationMillisec = faker.number.int({ min: 30000, max: 300000 });

        const dto: CreateAudioTrackDto = {
          title: faker.music.songName(),
          url: faker.helpers.arrayElement([
            "https://s3.z-aliyun-stage.36node.com/haivivi-dev/platform-core-1230/portal/resources/1758620505977_c1dfe6bd.mp3",
          ]),
          description: faker.lorem.paragraph(),
          artist: faker.person.fullName(),
          lyrics: generateMockLyrics(4, 4),
          genre: faker.helpers.arrayElement([
            "流行",
            "摇滚",
            "爵士",
            "古典",
            "电子",
            "民谣",
            "说唱",
            "乡村",
            "R&B",
            "蓝调",
            "雷鬼",
            "朋克",
            "金属",
            "新世纪",
            "世界音乐",
          ]),
          coverUrl:
            "https://s3.z-aliyun-stage.36node.com/haivivi-dev/platform-core-1230/portal/resources/1758620800632_da821ef2.jpg",
          publishTime: faker.date.past({ years: 5 }).toISOString(),
          albumName: faker.music.songName(),
          durationMillisec,
          tags: faker.helpers.arrayElements(
            [
              "热门",
              "经典",
              "新歌",
              "推荐",
              "收藏",
              "抒情",
              "动感",
              "节奏感",
              "治愈",
              "励志",
              "怀旧",
              "青春",
              "爱情",
              "友情",
              "亲情",
              "工作",
              "运动",
              "放松",
              "睡前",
              "开车",
              "华语",
              "英语",
              "日语",
              "韩语",
              "粤语",
              "男声",
              "女声",
              "合唱",
              "纯音乐",
              "现场版",
            ],
            { min: 1, max: 4 },
          ),
        };

        await safeCreate(() => createAudioTrack({ body: dto }));
      }),
    ),
  );
};
