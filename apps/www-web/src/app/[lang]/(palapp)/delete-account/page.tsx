import React from "react";
import { getDictionary } from "src/dictionaries";
import { getRegionsData } from "src/features/auth";

import DeleteAccount from "./delete-account";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
}

export default async function DeleteAccountPage(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  const dict = await getDictionary(lang);
  const regions = await getRegionsData();

  return (
    <div id="delete-account-page" className="h-full w-full max-w-[480px] p-6">
      <DeleteAccount dict={dict} lang={lang} regions={regions} />
    </div>
  );
}
