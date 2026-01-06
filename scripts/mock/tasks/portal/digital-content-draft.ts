import { fakerZH_CN as faker } from "@faker-js/faker";
import {
  createDigitalContentDraft,
  CreateDigitalContentDraftDto,
  updateDigitalContentDraftStatus,
} from "@haivivi/portal-sdk-ts-fetch";
import {
  createAudioTrack,
  CreateAudioTrackDto,
} from "@haivivi/pal-sdk-ts-fetch";
import { settings } from "../../settings";
import { safeCreate } from "../../utils/safe-create";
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
// 创建已入库的数字内容草稿（先创建曲库资源，再创建草稿）
export const cookDigitalContentDraftStored = async (count: number = 20) => {
  await Promise.all(
    Array.from({ length: count }).map(() =>
      limit(async () => {
        try {
          const durationMillisec = faker.number.int({
            min: 30000,
            max: 300000,
          });
          const cutPrefixMillisec = faker.number.int({
            min: 0,
            max: durationMillisec - 2,
          });
          const cutSuffixMillisec = faker.number.int({
            min: cutPrefixMillisec + 1,
            max: durationMillisec - 1,
          });

          const title = faker.music.songName();
          const author = faker.person.fullName();
          const lyrics = generateMockLyrics(4, 5);
          const genre = faker.helpers.arrayElement([
            "流行",
            "摇滚",
            "爵士",
            "古典",
            "电子",
            "民谣",
            "说唱",
            "乡村",
          ]);
          const coverUrl = faker.image.url();
          const albumName = faker.music.songName();
          const publishTime = faker.date.past().toISOString();
          const url = faker.helpers.arrayElement([
            "https://s3.z-aliyun-stage.36node.com/haivivi-dev/mock/private/test-audio.mp3",
            "https://s3.z-aliyun-stage.36node.com/haivivi-dev/mock/private/test-audio1.mp3",
          ]);

          // 1. 先创建曲库资源
          const audioTrackDto: CreateAudioTrackDto = {
            title,
            url,
            description: `${genre}歌曲 - ${albumName}`,
            artist: author,
            lyrics,
          };

          const audioTrackResponse = await safeCreate(() =>
            createAudioTrack({
              body: audioTrackDto,
            }),
          );
          if (!audioTrackResponse) return; // 跳过已存在的记录
          const audioTrackId = audioTrackResponse.data.id;

          // 2. 再创建数字内容草稿，关联曲库ID
          const draftDto: CreateDigitalContentDraftDto = {
            type: "AUDIO_TRACK",
            title,
            url,
            audioTrackId, // 关联曲库ID
            audioTrackMetadata: {
              title,
              author,
              lyrics,
              genre,
              coverUrl,
              publishTime,
              albumName,
              cutPrefixMillisec,
              cutSuffixMillisec,
              durationMillisec,
            },
          };

          const draftResponse = await safeCreate(() =>
            createDigitalContentDraft({
              body: draftDto,
            }),
          );
          if (!draftResponse) return; // 跳过已存在的记录

          // 3. 更新草稿状态为已入库
          await updateDigitalContentDraftStatus({
            path: { digitalContentDraftId: draftResponse.data.id },
            body: { status: "STORED" },
          });
        } catch (error) {
          console.error(
            "Failed to create stored digital content draft:",
            error,
          );
        }
      }),
    ),
  );
};

// 创建待审核的数字内容草稿（无曲库ID）
export const cookDigitalContentDraftPending = async (count: number = 80) => {
  await Promise.all(
    Array.from({ length: count }).map(() =>
      limit(async () => {
        const durationMillisec = faker.number.int({ min: 30000, max: 300000 });
        const cutPrefixMillisec = faker.number.int({
          min: 0,
          max: durationMillisec - 2,
        });
        const cutSuffixMillisec = faker.number.int({
          min: cutPrefixMillisec + 1,
          max: durationMillisec - 1,
        });

        const dto: CreateDigitalContentDraftDto = {
          type: "AUDIO_TRACK",
          title: faker.music.songName(),
          url: faker.helpers.arrayElement([
            "https://s3.z-aliyun-stage.36node.com/haivivi-dev/mock/private/test-audio.mp3",
            "https://s3.z-aliyun-stage.36node.com/haivivi-dev/mock/private/test-audio1.mp3",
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
        await safeCreate(() => createDigitalContentDraft({ body: dto }));
      }),
    ),
  );
};

// 主函数：同时生成待审核和已入库的数字内容草稿
export const cookDigitalContentDraft = async (
  totalCount: number = 100,
  storedRatio: number = 0.2, // 20%的数据为已入库状态
) => {
  const storedCount = Math.floor(totalCount * storedRatio);
  const pendingCount = totalCount - storedCount;

  console.log(`生成数字内容草稿: ${totalCount} 条`);
  console.log(`  - 已入库: ${storedCount} 条`);
  console.log(`  - 待审核: ${pendingCount} 条`);

  // 并行生成两种类型的数据
  await Promise.all([
    cookDigitalContentDraftStored(storedCount),
    cookDigitalContentDraftPending(pendingCount),
  ]);
};
