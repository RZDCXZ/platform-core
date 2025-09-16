import { Header } from "src/components/header";
import {
  createLeads,
  getHomeContent,
  type CreateLeadsDto,
} from "src/features/home";

import { HomeApplicationBanner } from "./components/application";
import { HomeCommentBanner } from "./components/comment";
import { HomeHeroBanner } from "./components/hero";
import { HomeIntroductoryBanner } from "./components/introductory";
import { HomeSubscribeBanner } from "./components/subscribe";
import { HomeSubscriptionDialog } from "./components/subscription-dialog";
import { HomeWelcome } from "./components/welcome";

interface IndexPageProps {
  params: Promise<{
    lang: string;
  }>;
}

async function submitForm(body: CreateLeadsDto) {
  "use server";

  try {
    await createLeads(body);
  } catch (err) {
    return false;
  }

  return true;
}

export default async function IndexPage(props: IndexPageProps) {
  const params = await props.params;

  const { lang } = params;

  const homePageContent = await getHomeContent(lang);

  return (
    <div id="home-banner">
      <HomeWelcome />
      <Header />

      <HomeHeroBanner videoUrl={homePageContent?.hero?.videoUrl} />

      <HomeIntroductoryBanner feature={homePageContent?.feature} />

      <HomeApplicationBanner app={homePageContent?.app} />

      <HomeCommentBanner comments={homePageContent?.comments} />
      <HomeSubscribeBanner doPost={submitForm} />

      <HomeSubscriptionDialog doPost={submitForm} />
    </div>
  );
}
