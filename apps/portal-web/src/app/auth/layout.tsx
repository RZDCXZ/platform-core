import Image from "next/image";
// import { Suspense } from "react";

import { RedirectIfAuthedSuspense } from "@/app/auth/redirect-if-authed.tsx";
import authImage from "@/assets/images/auth/auth-hero.png";

export const dynamic = "force-dynamic";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- 类型不固定
function AuthLayout({ children }: { children: any }) {
  return (
    // <Suspense>
    <RedirectIfAuthedSuspense>
      <div className="grid min-h-screen grid-cols-12 overflow-auto bg-white dark:bg-black">
        <div className="relative hidden lg:col-span-7 lg:block xl:col-span-8 2xl:col-span-8">
          <div className="absolute inset-0 flex items-center justify-center">
            <Image
              alt="Auth Image"
              className="object-cover"
              fill
              src={authImage}
            />
          </div>
        </div>
        <div className="col-span-12 lg:col-span-5 xl:col-span-4 2xl:col-span-4">
          {children}
        </div>
      </div>
    </RedirectIfAuthedSuspense>
    // </Suspense>
  );
}

export default AuthLayout;
