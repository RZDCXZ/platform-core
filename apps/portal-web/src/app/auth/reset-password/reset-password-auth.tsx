"use client";

import { Checkbox } from "@repo/ui/checkbox";
import { FormLabel } from "@repo/ui/form";
import { FormInputPassword } from "@repo/ui/forms";
import { Check, KeyRound, Loader2 } from "@repo/ui/icons";
import Link from "next/link";
import React from "react";

import { Button } from "@/components/ui/button";
import { routes } from "@/lib/route";

import { useResetPassword } from "./use-reset-password";

function ResetPasswordAuth() {
  const { isLoading, control, onSubmit } = useResetPassword();

  return (
    <>
      <div>
        <div className="form-control">
          <FormLabel htmlFor="password" title="Password" />
          <FormInputPassword
            borderOffset={false}
            bordered={false}
            className="w-full focus:border-transparent focus:outline-0"
            control={control}
            id="password"
            name="password"
            placeholder="Password"
            size="sm"
            startIcon={<KeyRound className="text-base-content/80" size={18} />}
          />
        </div>
        <div className="form-control mt-3">
          <FormLabel htmlFor="confirmPassword" title="Confirm Password" />
          <FormInputPassword
            borderOffset={false}
            bordered={false}
            className="w-full focus:border-transparent focus:outline-0"
            control={control}
            id="confirmPassword"
            name="confirmPassword"
            placeholder="Confirm Password"
            size="sm"
            startIcon={<KeyRound className="text-base-content/80" size={18} />}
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
            <Check size={16} />
          )}
          Change Password
        </Button>
      </div>
      <p className="text-base-content/80 mt-4 text-center text-sm md:mt-6">
        Go to{" "}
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

export { ResetPasswordAuth };
