import Image from "next/image";
import { redirect } from "next/navigation";
import NFCContent from "src/components/palapp/nfc/nfc-content";
import NFCFooter from "src/components/palapp/nfc/nfc-footer";
import NFCHeader from "src/components/palapp/nfc/nfc-header";
import { getTrigger } from "src/features/pal";

interface NFCPageProps {
  params: {
    lang: string;
    key: string;
  };
}
export default async function NFCPage({ params: { lang, key } }: NFCPageProps) {
  const res = await getTrigger(key);
  if (!res?.data.websiteSettings) {
    return redirect("/");
  }
  const {
    websiteSettings: { h201, redirectTo, type },
  } = res.data;

  if (type === "REDIRECT") {
    if (redirectTo) {
      return redirect(redirectTo);
    }
    return redirect("/");
  }

  if (!h201) {
    return redirect("/");
  }

  const { buyLink, character, signature, audioUrl } = h201;

  return (
    <div className="fixed left-0 top-0 flex h-screen w-screen items-center justify-center overflow-x-hidden">
      <div className="relative flex h-full w-full min-w-[320px] max-w-[1440px] flex-col items-center justify-between">
        <div className="absolute -top-[8%] left-[13.6%] -z-10 h-full max-h-[1180px] w-full min-w-[430px]">
          <Image fill src="/assets/nfc-comet.svg" alt="bg" />
        </div>
        <NFCHeader />
        <NFCContent
          character={character}
          signature={signature}
          audioUrl={audioUrl}
          lang={lang}
        />
        <NFCFooter lang={lang} buyLink={buyLink} />
      </div>
    </div>
  );
}
