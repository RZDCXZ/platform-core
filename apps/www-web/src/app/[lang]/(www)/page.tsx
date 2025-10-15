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
  searchParams: Promise<{
    preview?: string;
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
  const searchParams = await props.searchParams;

  const isPreview = searchParams.preview !== undefined;
  const status = isPreview ? "DRAFT" : "PUBLISHED";
  const { lang } = params;

  const homePageContent = await getHomeContent(lang, status);

  return (
    <div id="home-banner" className="overflow-x-hidden">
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
