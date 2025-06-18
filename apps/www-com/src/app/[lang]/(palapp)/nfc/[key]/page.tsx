import { redirect } from "next/navigation";
import NFCContent from "src/components/palapp/nfc/nfc-content";
import NFCFooter from "src/components/palapp/nfc/nfc-footer";
import NFCHeader from "src/components/palapp/nfc/nfc-header";
import { getTrigger } from "src/features/pal";

interface NFCPageProps {
  params: Promise<{
    lang: string;
    key: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function NFCPage(props: NFCPageProps) {
  const params = await props.params;

  const { lang, key } = params;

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
    <div className="bg-top-right customMobile:bg-size-[840px_444px] broad:bg-size-[1728px_888px] customMobile:bg-position-[10%_10%] broad:bg-position-[-50%_10%] desktop:bg-position-[calc(50%+594px)_10%]! flex h-screen w-screen flex-col justify-between overflow-hidden bg-[url('/assets/nfc/bg.svg')] bg-fixed bg-no-repeat py-6">
      <NFCHeader />
      <div className="grow overflow-y-scroll px-6">
        <NFCContent
          character={character}
          signature={signature}
          audioUrl={audioUrl}
          lang={lang}
        />
      </div>
      <NFCFooter lang={lang} buyLink={buyLink} />
    </div>
  );
}
