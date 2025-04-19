import type { ReactNode } from "react";

import { Theme } from "@repo/ui/themes";
import { Toaster } from "sonner";

import { AccessControl } from "@/contexts/access-control";
import { AuthContextProvider } from "@/contexts/auth";
import { GlobalContextProvider } from "@/contexts/global";

function AppProvider({ children }: { children: ReactNode }) {
  return (
    <Theme>
      <GlobalContextProvider>
        <AuthContextProvider>
          <AccessControl>
            <div className="js-auth-provider">{children}</div>
          </AccessControl>
        </AuthContextProvider>
        <Toaster className="toaster-container" richColors />
      </GlobalContextProvider>
    </Theme>
  );
}

export default AppProvider;
