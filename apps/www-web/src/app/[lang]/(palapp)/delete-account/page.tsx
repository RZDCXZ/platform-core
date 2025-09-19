import { getRegionsData } from "src/features/auth";

import DeleteAccount from "./delete-account";

export default async function DeleteAccountPage() {
  const regions = await getRegionsData();

  return (
    <div id="delete-account-page" className="h-full w-full max-w-[480px] p-6">
      <DeleteAccount regions={regions} />
    </div>
  );
}
