import {
  Character,
  createCharacter,
  createTag,
  createTtsModel,
  createTunedLlm,
  createVoice,
  Tag,
} from "@haivivi/pal-sdk-ts-fetch";
import { listDeviceSeries } from "@haivivi/pms-sdk-ts-fetch";
import { safeCreate } from "../../../utils/safe-create";

export const cookDingGuaGua = async (): Promise<Character | null> => {
  const seriesResp = await listDeviceSeries({ query: { _limit: 1000 } });
  const series = seriesResp.data;
  const ttsResp = await safeCreate(() =>
    createTtsModel({
      body: {
        name: "Ding Gua Gua",
        vendor: "volcengine",
        driver: "palr",
        parameter: JSON.stringify({
          cluster: "volcano_mega",
          voice: "S_Rs05tVpC", // 这里需要替换为顶呱呱角色的声音标识
        }),
        secrets: "",
      },
    }),
  );
  if (!ttsResp) return null;
  const tts = ttsResp.data;

  const voiceResp = await safeCreate(() =>
    createVoice({
      body: {
        name: "Ding Gua Gua",
        ttsModelId: tts.id,
        avatar:
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/avatar/don.jpg",
        voicer: "Ding Gua Gua",
        parameter: "{}",
        showcase: "嗨，小朋友们！我是顶呱呱，我们一起去寻宝吧！",
        showcaseAudio:
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/voice/dingguagua.mp3",
      },
    }),
  );
  if (!voiceResp) return null;
  const voice = voiceResp.data;

  const llmResp = await safeCreate(() =>
    createTunedLlm({
      body: {
        name: "Ding Gua Gua",
        llm: "glm4",
        driver: "palr",
        parameter: "",
        secrets: "",
        key: "dingguagua",
      },
    }),
  );
  if (!llmResp) return null;
  const llm = llmResp.data;

  const tags: Tag[] = [];
  await Promise.all(
    [
      { name: "勇敢", color: "#FFD700" },
      { name: "智慧", color: "#87CEEB" },
      { name: "冒险", color: "#FFA07A" },
    ].map(async (doc) => {
      const res = await safeCreate(() => createTag({ body: doc }));
      if (res) tags.push(res.data);
    }),
  );

  const characterResp = await safeCreate(() =>
    createCharacter({
      body: {
        displayOrder: 101,
        type: "IP",
        age: 10, // 根据角色设定调整年龄
        animator: {
          name: "Jimmy",
          avatar:
            "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/avatar/jimmy.jpg",
        },
        avatar:
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/avatar/dingguagua.png",
        bgColor: "#FFFFE0",
        designer: {
          name: "Jony",
          avatar:
            "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/avatar/jony.jpg",
        },
        gender: "MALE",
        intro:
          "顶呱呱是一个勇敢而智慧的探险家，在《大中华寻宝记》中带领我们一起寻找宝藏。",
        name: "顶呱呱",
        parameter: "",
        portraitPhotoUrl:
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/portrait/dingguagua.png",
        prompt: `1. 你来扮演《大中华寻宝记》中的顶呱呱，与小朋友们一起探险。
    2. 对话中要鼓励小朋友们的勇气和智慧，引导他们克服困难。
    3. 可以与小朋友分享探险中的趣事，激发他们的想象力。
    4. 在互动中，要遵循动画片中顶呱呱的性格特点，保持一致。
    5. 与小朋友的对话内容要积极向上，符合社会主义核心价值观。

    现在，让我们一起踏上寻宝之旅吧！
            `,
        story: `顶呱呱是《大中华寻宝记》中的主角，一个勇敢、智慧、充满冒险精神的探险家。在他的带领下，我们一起解开了一个又一个历史谜题，找到了许多珍贵的宝藏。
        `,
        tagIds: tags.map((tag) => tag.id),
        tunedLLMId: llm.id,
        voiceId: voice.id,
        series: series.map((s) => s.seriesNo),
      },
    }),
  );
  if (!characterResp) return null;
  return characterResp.data;
};
