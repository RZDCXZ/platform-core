import { HomeApp } from "src/features/home";
import { HomeApplicationDesktop } from "./application-desktop";
import { HomeApplicationMobile } from "./application-mobile";

interface HomeApplicationBannerProps {
  app?: HomeApp;
}

export function HomeApplicationBanner({ app }: HomeApplicationBannerProps) {
  return (
    <>
      <HomeApplicationDesktop app={app} />
      <HomeApplicationMobile app={app} />
    </>
  );
}
