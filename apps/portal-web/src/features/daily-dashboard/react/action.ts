"use server";

import { settings } from "@/config";
import { makeAction } from "@/lib/action";

export const getUserScope = makeAction(async () => {
  return settings.pal.user.scopes;
});
