"use client";

import { Checkbox } from "@repo/ui/checkbox";
import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { Loader2, Mail, MailPlus } from "@repo/ui/icons";
import Link from "next/link";
import React from "react";

import { Button } from "@/components/ui/button";
import { routes } from "@/lib/route";

import { useForgotPassword } from "./use-forgot-password";

function ForgotPasswordAuth() {
  const { isLoading, control, onSubmit } = useForgotPassword();

  return (
    <>
      <div>
        <div className="form-control">
          <FormLabel htmlFor="email" title="Email Address" />
          <FormInput
            borderOffset={false}
            bordered={false}
            className="w-full focus:border-transparent focus:outline-0"
            control={control}
            id="email"
            name="email"
            placeholder="Email Address"
            size="sm"
            startIcon={<Mail className="text-base-content/80" size={18} />}
          />
        </div>
        <div className="mt-4 flex items-center gap-3 md:mt-6">
          <Checkbox color="primary" id="agreement" name="agreement" size="xs" />
          <label htmlFor="agreement">
            I agree with{" "}
            <span className="text-primary cursor-pointer underline">
              terms and conditions
            </span>
          </label>
        </div>
      </div>
      <div className="mt-4 md:mt-6">
        <Button
          className="w-full gap-3 text-base"
          color="primary"
          onClick={onSubmit}
        >
          {isLoading ? (
            <Loader2 className="animate-spin" size={16} />
          ) : (
            <MailPlus size={16} />
          )}
          Send a reset link
        </Button>
      </div>
      <p className="text-base-content/80 mt-4 text-center text-sm md:mt-6">
        I have already to{" "}
        <Link
          className="text-primary hover:underline"
          href={routes.pages.auth.login}
        >
          Login
        </Link>
      </p>
    </>
  );
}

export { ForgotPasswordAuth };
