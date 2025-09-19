import { CreateLeadsDto } from "src/features/home";
import { HomeSubscribeDesktop } from "./subscribe-desktop";
import { HomeSubscribeMobile } from "./subscribe-mobile";

interface HomeSubscribeProps {
  doPost: (body: CreateLeadsDto) => Promise<boolean>;
}

export function HomeSubscribeBanner({ doPost }: HomeSubscribeProps) {
  return (
    <>
      <HomeSubscribeDesktop doPost={doPost} />
      <HomeSubscribeMobile doPost={doPost} />
    </>
  );
}
