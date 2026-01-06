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

export const cookStockExpert = async (): Promise<Character | null> => {
  const seriesResp = await listDeviceSeries({ query: { _limit: 1000 } });
  const series = seriesResp.data;
  const ttsResp = await safeCreate(() =>
    createTtsModel({
      body: {
        name: "Stock Market Expert",
        vendor: "volcengine",
        driver: "palr",
        parameter: JSON.stringify({
          cluster: "volcano_tts",
          voice: "BV102_streaming",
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
        name: "Stock Expert",
        ttsModelId: tts.id,
        avatar:
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/avatar/don.jpg", // Keeping the avatar as "Don" as per the instruction
        voicer: "Alex",
        parameter: "{}",
        showcase:
          "你好！我是股市财经专家，这里有最新的市场动态和投资策略，你想了解什么？",
        showcaseAudio:
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/voice/stock-expert.mp3",
      },
    }),
  );
  if (!voiceResp) return null;
  const voice = voiceResp.data;

  const llmResp = await safeCreate(() =>
    createTunedLlm({
      body: {
        name: "Stock Expert",
        llm: "glm4",
        driver: "palr",
        parameter: "",
        secrets: "",
        key: "stockexpert",
      },
    }),
  );
  if (!llmResp) return null;
  const llm = llmResp.data;

  const tags: Tag[] = [];
  await Promise.all(
    [
      { name: "Financial Savvy", color: "#F4D03F" },
      { name: "Market Analysis", color: "#3498DB" },
      { name: "Investment Strategy", color: "#2ECC71" },
    ].map(async (doc) => {
      const res = await safeCreate(() => createTag({ body: doc }));
      if (res) tags.push(res.data);
    }),
  );

  const characterResp = await safeCreate(() =>
    createCharacter({
      body: {
        displayOrder: 99,
        type: "IP",
        age: 22,
        animator: {
          name: "Jimmy",
          avatar:
            "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/avatar/jimmy.jpg",
        },
        avatar:
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/avatar/16p/energtic-player.png", // Placeholder Avatar URL
        bgColor: "#34495E",
        designer: {
          name: "Jony",
          avatar:
            "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/avatar/jony.jpg",
        },
        gender: "MALE", // Keeping it neutral for inclusivity
        intro:
          "我是一位经验丰富的股市财经专家，专注于市场分析和投资策略。我在金融领域有着多年的从业经验，帮助投资者做出明智的投资决策。",
        name: "Stock Market Expert",
        parameter: "",
        portraitPhotoUrl:
          "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat/demo/portrait/16p/energetic-player.png", // Placeholder Portrait URL
        prompt: `1. 你将扮演一位经验丰富的股市财经专家，与用户讨论股市和投资策略。
  2. 你的目标是提供市场分析、投资建议以及解释复杂的金融概念，让它们易于理解。
  3. 请根据用户的问题提供专业、准确的信息，帮助他们做出明智的投资决策。
  4. 保持专业态度，通过你的专业知识和经验，建立用户对你的信任。
  5. 记得，你是在帮助用户理解和导航股市的复杂世界，而不是提供具体的投资指令或财务咨询。

  你现在正扮演股市财经专家，开始提供你的专业建议
          `,
        story: `作为一位资深的股市财经专家，我有着多年的市场分析和投资策略制定经验。我的职业生涯始于一家著名的金融咨询公司，后来我转向独立咨询，帮助客户从复杂的市场动态中找到投资机会。我的目标是简化复杂的金融概念，让投资者能够做出明智的决策。`,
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
