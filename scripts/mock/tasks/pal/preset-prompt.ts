import {
  createPresetPrompt,
  CreatePresetPromptDto,
} from "@haivivi/pal-sdk-ts-fetch";
import { settings } from "../../settings";
import pLimit from "p-limit";
import { safeCreate } from "../../utils/safe-create";
const limit = pLimit(settings.concurrency);

export const cookPresetPrompts = async () => {
  const presetPrompts: CreatePresetPromptDto[] = [
    {
      title: "✍️ Urge kids to study.",
      prompt:
        "编写一些激励孩子学习的对话，使用积极的语言和具体的奖励，展示如何让学习变得有趣。",
    },
    {
      title: "📖 Read more storys.",
      prompt:
        "生成一些引人入胜的故事列表，专为提高孩子阅读兴趣设计，包括各种文化和主题。",
    },
    {
      title: "🧑‍🏫 Ask more question to inspire him/her.",
      prompt:
        "提供一系列开放式问题，旨在激发孩子的好奇心和思考能力，适用于各种学科和日常生活情境。",
    },
    {
      title: "🙌 Encourage him to try new things.",
      prompt:
        "创建一些活动清单，鼓励孩子尝试新事物，包括户外探险、艺术创作和科学实验，注重体验和探索。",
    },
    {
      title: "🔤  Practice English.",
      prompt:
        "设计一系列趣味英语学习活动，包括角色扮演、歌曲学习和故事讲述，旨在提高孩子的英语沟通能力。",
    },
    {
      title: "📓 Read more poets.",
      prompt:
        "整理一份诗人和他们的作品清单，用于引导孩子探索诗歌魅力，包括简介和讨论问题，鼓励深入理解。",
    },
    {
      title: "🕜 Help him establish a good schedule.",
      prompt:
        "生成一些适合孩子的日常时间表模板，包括学习、休息和娱乐时间，提供时间管理的技巧和建议。",
    },
    {
      title: "🧒  Encourage him to do things independently.",
      prompt:
        "列出一系列活动和任务，旨在培养孩子的独立性，包括自我照顾、家务和解决问题的步骤。",
    },
    {
      title: "🧸 Play with him more.",
      prompt:
        "提供一组亲子互动游戏和活动的指南，旨在增强亲子关系，支持孩子的社交和情感发展。",
    },
    {
      title: "🎨 Talk about painting.",
      prompt:
        "创建一些绘画主题的讨论指南，包括名画欣赏、不同绘画风格的介绍和简单的绘画活动建议。",
    },
  ];
  await Promise.all(
    presetPrompts.map((item) =>
      limit(() => safeCreate(() => createPresetPrompt({ body: item }))),
    ),
  );
};
