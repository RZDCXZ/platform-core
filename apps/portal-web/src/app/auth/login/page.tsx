import { AuthThemeToggle } from "@/app/auth/components/theme-toggle";
import darkLogo from "@/assets/images/logo/logo-blue.png";
import lightLogo from "@/assets/images/logo/logo.svg";
import { Logo } from "@/components/logo";

import { LoginAuth } from "./login-auth";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "登录",
};

function LoginPage() {
  return (
    <div className="flex flex-col items-stretch p-6 md:p-8 lg:p-16">
      <div className="flex items-center justify-between">
        <Logo
          darkLogo={darkLogo.src}
          lightLogo={lightLogo as string}
          size={30}
        />
        <AuthThemeToggle />
      </div>
      <h3 className="mt-8 text-center text-2xl font-medium md:mt-12 lg:mt-24">
        欢迎登录 Portal
      </h3>
      <div className="mt-6 md:mt-10">
        <LoginAuth />
      </div>
    </div>
  );
}

export default LoginPage;
