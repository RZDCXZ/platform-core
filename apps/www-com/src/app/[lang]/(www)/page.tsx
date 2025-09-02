import { mergeObject } from "@repo/ts-utils/object";
import {
  HomeApplication,
  HomeApplicationWithMobile,
  HomeCommentWithMobile,
  HomeCommentWithWeb,
  HomeFeatureWithMobile,
  HomeFeatureWithWeb,
  // HomeFeature,
  HomeHero,
  HomeHeroWithMobile,
  HomeSubscribe,
  HomeSubscribeWithMobile,
  HomeSubstriptionDialog,
  HomeWelcome,
} from "src/app/[lang]/(www)/components";
import { Header } from "src/components/header";
import { settings } from "src/config";
import { createLeads, type CreateLeadsDto } from "src/features/pms";

import { getHomePageData } from "./action";

interface IndexPageProps {
  params: Promise<{
    lang: string;
  }>;
}

async function submitForm(body: CreateLeadsDto) {
  "use server";

  try {
    await createLeads({ body });
  } catch (err) {
    return false;
  }

  return true;
}

export default async function IndexPage(props: IndexPageProps) {
  const params = await props.params;

  const { lang } = params;

  const domain = settings.static.endpoint;
  const homePagePrimary = await getHomePageData(lang);
  const homePageSecondary = await getHomePageData(lang === "zh" ? "en" : "zh");
  const homePageDefault = {
    app: {
      imageMobileUrls: [
        lang === "zh"
          ? "/assets/home-application-app-zh-2.png"
          : "/assets/home-application-app-2.png",
        lang === "zh"
          ? "/assets/home-application-app-zh-1.png"
          : "/assets/home-application-app-1.png",
      ],
      imageWebUrls: [
        lang === "zh"
          ? "/assets/home-application-app-zh-2.svg"
          : "/assets/home-application-app-2.svg",
        lang === "zh"
          ? "/assets/home-application-app-zh-1.svg"
          : "/assets/home-application-app-1.svg",
      ],
    },
    comments:
      lang === "zh"
        ? [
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
              content: "相信孩子一定也会想拥有一个这样的“哆啦A梦”！",
              imageUrl: "/assets/home-comment/avatar-zh-6.png",
              imageCircle: true,
            },
          ]
        : [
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
              content:
                'Children will surely want to have a "Doraemon" of their own.',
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
    feature: {
      imageMobileUrls: [
        "/assets/mobile-home/feature-1.png",
        "/assets/mobile-home/feature-2.png",
        "/assets/mobile-home/feature-3.png",
        "/assets/mobile-home/feature-4.png",
      ],
      imageWebUrls: [
        "/assets/video-cover-2.png",
        "/assets/video-cover-1.png",
        "/assets/video-cover-5.png",
        "/assets/video-cover-3.png",
      ],
    },
    hero: {
      videoUrl:
        lang === "zh"
          ? `${domain}/public/assets/videos/bubblepal_tvc_2405_zh.webm`
          : `${domain}/public/assets/videos/bubblepal_tvc_2405_en.webm`,
    },
  };
  const mergeHomePage = mergeObject(
    homePageDefault,
    homePageSecondary,
    homePagePrimary,
  );
  return (
    <div id="home-banner">
      <HomeWelcome />
      <Header lang={lang} />

      <HomeHero lang={lang} videoUrl={mergeHomePage.hero.videoUrl} />
      <HomeHeroWithMobile lang={lang} videoUrl={mergeHomePage.hero.videoUrl} />

      <HomeFeatureWithWeb
        imageUrls={mergeHomePage.feature?.imageWebUrls}
        lang={lang}
      />
      <HomeFeatureWithMobile
        imageUrls={mergeHomePage.feature?.imageMobileUrls}
        lang={lang}
      />

      {/* <HomeFeature dict={dict} lang={lang} /> */}

      <HomeApplication app={mergeHomePage.app} lang={lang} />
      <HomeApplicationWithMobile app={mergeHomePage.app} lang={lang} />

      <HomeCommentWithWeb comments={mergeHomePage.comments} lang={lang} />
      <HomeCommentWithMobile comments={mergeHomePage.comments} lang={lang} />
      <HomeSubscribe doPost={submitForm} lang={lang} />
      <HomeSubscribeWithMobile doPost={submitForm} lang={lang} />

      <HomeSubstriptionDialog doPost={submitForm} lang={lang} />
    </div>
  );
}
