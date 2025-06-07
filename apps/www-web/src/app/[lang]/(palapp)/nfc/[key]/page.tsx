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
    <div className="bg-top-right flex h-full max-h-full flex-col justify-between overflow-hidden bg-[url(/assets/nfc-comet.svg)] bg-auto bg-no-repeat">
      <NFCHeader />
      <NFCContent
        character={character}
        signature={signature}
        audioUrl={audioUrl}
        lang={lang}
      />
      <NFCFooter lang={lang} buyLink={buyLink} />
    </div>
  );
}
