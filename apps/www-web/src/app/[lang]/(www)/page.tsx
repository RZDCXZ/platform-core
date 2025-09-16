import {
  ApplicationBanner,
  HeroBanner,
  HomeSubstriptionDialog,
  HomeWelcome,
  HomeFeature,
  CommentBanner,
  HomeSubscribeBanner,
} from "src/app/[lang]/(www)/components";
import { Header } from "src/components/header";

import {
  createLeads,
  getHomeContent,
  type CreateLeadsDto,
} from "src/features/home";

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

      <HeroBanner hero={homePageContent?.hero} />

      <HomeFeature
        webUrls={homePageContent?.feature?.imageWebUrls}
        mobileUrls={homePageContent?.feature?.imageMobileUrls}
      />

      <ApplicationBanner />

      <CommentBanner comments={homePageContent?.comments} />

      <HomeSubscribeBanner doPost={submitForm} />

      <HomeSubstriptionDialog doPost={submitForm} />
    </div>
  );
}
