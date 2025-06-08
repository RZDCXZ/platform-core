import { Logo } from "@/components/logo";
import { ThemeToggleButton } from "@/components/theme-toggle-button";

import { ResetPasswordAuth } from "./reset-password-auth";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset Password",
};

function ResetPasswordPage() {
  return (
    <div className="flex flex-col items-stretch p-6 md:p-8 lg:p-16">
      <div className="flex items-center justify-between">
        <Logo />
        <ThemeToggleButton />
      </div>
      <h3 className="mt-8 text-center text-xl font-semibold md:mt-12 lg:mt-24">
        Reset Password
      </h3>
      <h3 className="text-base-content/70 mt-2 text-center text-sm">
        Seamless Access, Secure Connection: Your Gateway to a Personalized
        Experience.
      </h3>
      <div className="mt-6 md:mt-10">
        <ResetPasswordAuth />
      </div>
    </div>
  );
}

export default ResetPasswordPage;
