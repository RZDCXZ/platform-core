import Image from "next/image";
import { Suspense } from "react";

import { RedirectIfAuthedSuspense } from "@/app/auth/redirect-if-authed.tsx";
import authImage from "@/assets/images/auth/auth-hero.png";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- 类型不固定
function AuthLayout({ children }: { children: any }) {
  return (
    <Suspense>
      <RedirectIfAuthedSuspense>
        <div className="grid min-h-screen grid-cols-12 overflow-auto">
          <div className="relative hidden bg-[#FFE9D1] lg:col-span-7 lg:block xl:col-span-8 2xl:col-span-9 dark:bg-[#14181c]">
            <div className="absolute inset-0 flex items-center justify-center">
              <Image
                alt="Auth Image"
                className="object-cover"
                src={authImage}
              />
            </div>
          </div>
          <div className="col-span-12 lg:col-span-5 xl:col-span-4 2xl:col-span-3">
            {children}
          </div>
        </div>
      </RedirectIfAuthedSuspense>
    </Suspense>
  );
}

export default AuthLayout;
