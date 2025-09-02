export interface CommentCardData {
  type: string;
  name: string;
  content: string;
  imageUrl: string;
  imageCircle: boolean;
}

export const getCardData = (lang: string): CommentCardData[] => {
  const cardData = {
    en: [
      {
        type: "Parents",
        name: "Jennifer Thompson",
        content:
          "BubblePal has created a talking, soulful toy that can accompany children as they grow up.",
        imageUrl: "/assets/home-comment/avatar-1.png",
        imageCircle: true,
      },
      {
        type: "Parents",
        name: "Yamada Rieko",
        content: 'Children will surely want to have a "Doraemon" of their own.',
        imageUrl: "/assets/home-comment/avatar-2.png",
        imageCircle: true,
      },
      {
        type: "Parents",
        name: "Christopher Brown",
        content:
          "Through artificial intelligence, BubblePal makes children's growth more loving!",
        imageUrl: "/assets/home-comment/avatar-3.png",
        imageCircle: true,
      },
      {
        type: "User",
        name: "Christopher Brown",
        content:
          "Inspiring children with leveraging AI to encourage their ideas is a great idea, right?",
        imageUrl: "/assets/home-comment/avatar-4.png",
        imageCircle: true,
      },
      {
        type: "User",
        name: "Emma Walter",
        content: "Right now Bubblepal is my best friend！",
        imageUrl: "/assets/home-comment/avatar-5.png",
        imageCircle: true,
      },
      {
        type: "Parents",
        name: "Seamus O'Connor",
        content: "They go far from beyond play.",
        imageUrl: "/assets/home-comment/avatar-6.png",
        imageCircle: true,
      },
    ],
    zh: [
      {
        type: "Media",
        name: "多知网",
        content:
          "BubblePal 打造了一个会说话，有灵魂的玩具，能更好的陪伴孩子快乐成长。",
        imageUrl: "/assets/home-comment/avatar-zh-1.png",
        imageCircle: false,
      },
      {
        type: "Media",
        name: "CGTN",
        content: "通过人工智能，BubblePal 让儿童的成长更有爱！",
        imageUrl: "/assets/home-comment/avatar-zh-2.png",
        imageCircle: false,
      },
      {
        type: "Media",
        name: "新浪财经",
        content:
          "这款产品是儿童玩具产品的颠覆性变革，Haivivi 或有望成长为中国 AI 玩具行业的明日之星。",
        imageUrl: "/assets/home-comment/avatar-zh-3.png",
        imageCircle: false,
      },
      {
        type: "Media",
        name: "极客公园",
        content:
          "BubblePal 基于 AI 大模型技术的深度应用，将被赋予启迪孩子智趣成长和情感陪伴的使命。",
        imageUrl: "/assets/home-comment/avatar-zh-4.png",
        imageCircle: false,
      },
      {
        type: "SelfMedia",
        name: "小树熊的世界",
        content:
          "在 AI 时代，让孩子提前接触这一点颠覆式技术，并借 AI 之力去启迪和回应孩子的奇思妙想，何乐而不为？",
        imageUrl: "/assets/home-comment/avatar-zh-5.png",
        imageCircle: true,
      },
      {
        type: "SelfMedia",
        name: "极客时间线",
        content: '相信孩子一定也会想拥有一个这样的"哆啦A梦"！',
        imageUrl: "/assets/home-comment/avatar-zh-6.png",
        imageCircle: true,
      },
    ],
  };
  return cardData[lang === "zh" ? "zh" : "en"];
};
