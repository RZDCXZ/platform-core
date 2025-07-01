import { faker } from "@faker-js/faker";
import {
  createCharacter,
  createTtsModel,
  createTunedLlm,
  createVoice,
} from "@haivivi/pal-sdk-ts-fetch";

export const mockCharacter = async () => {
  // 创建 TTS 模型
  const ttsModelRes = await createTtsModel({
    body: {
      driver: "xxx",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      vendor: "xxx",
    },
  });
  const ttsModel = ttsModelRes.data;

  // 创建声音
  const voiceRes = await createVoice({
    body: {
      name: "xxx",
      ttsModelId: ttsModel.id,
      parameter: "xxx",
      showcase: "Test voice showcase",
      voicer: "Test voicer",
    },
  });
  const voice = voiceRes.data;

  // 创建调优 LLM
  const tunedLLMRes = await createTunedLlm({
    body: {
      driver: "xxx",
      llm: "sss",
      name: "xxx",
      parameter: "xxx",
      secrets: "xxx",
      key: faker.string.uuid(),
    },
  });
  const tunedLLM = tunedLLMRes.data;

  // 创建角色
  const characterRes = await createCharacter({
    body: {
      avatar: "xxx",
      designer: {
        name: "xxx",
        avatar: "xxx",
      },
      animator: {
        name: "xxx",
        avatar: "xxx",
      },
      gender: "FEMALE",
      intro: "xxx",
      name: "xxx",
      prompt: "prompt",
      type: "IP",
      tagIds: [],
      voiceId: voice.id,
      tunedLLMId: tunedLLM.id,
      bgColor: "#ffffff",
      portraitPhotoUrl: "https://xx.xx.xx",
      story: "xxx",
    },
  });
  const character = characterRes.data;

  return character;
};
