import Image from "next/image";
import { ReactNode } from "react";

import authImage from "@/assets/images/auth/auth-hero.png";

export const dynamic = "force-dynamic";

function AuthLayout({ children }: { children: ReactNode }) {
  return (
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
  );
}

export default AuthLayout;
