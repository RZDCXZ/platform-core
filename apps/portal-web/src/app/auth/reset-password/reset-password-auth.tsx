"use client";

import React from "react";

import { Button } from "@repo/ui/button";
import { Checkbox } from "@repo/ui/checkbox";
import { FormLabel } from "@repo/ui/form";
import { FormInputPassword } from "@repo/ui/forms";
import { Check, KeyRound } from "@repo/ui/icons";
import Link from "next/link";

import { routes } from "@/lib/routes";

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
            <span className="cursor-pointer text-primary underline">
              terms and conditions
            </span>
          </label>
        </div>
      </div>
      <div className="mt-4 md:mt-6">
        <Button
          className="gap-3 text-base"
          color="primary"
          fullWidth
          loading={isLoading}
          onClick={onSubmit}
          startIcon={<Check size={16} />}
        >
          Change Password
        </Button>
      </div>
      <p className="mt-4 text-center text-sm text-base-content/80 md:mt-6">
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
