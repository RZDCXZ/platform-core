"use client";

import { Checkbox } from "@repo/ui/checkbox";
import { Loader2, Mail, MailPlus } from "lucide-react";
import Link from "next/link";
import React from "react";

import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { routes } from "@/lib/route";

import { useForgotPassword } from "./use-forgot-password";

function ForgotPasswordAuth() {
  const { isLoading, form, onSubmit } = useForgotPassword();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <div>
          <div className="form-control">
            <FormInput
              label="Email Address"
              control={form.control}
              name="email"
              placeholder="Email Address"
              prefix={<Mail className="text-base-content/80" size={18} />}
            />
          </div>
          <div className="mt-4 flex items-center gap-3 md:mt-6">
            <Checkbox
              color="primary"
              id="agreement"
              name="agreement"
              size="xs"
            />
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
      </form>
    </Form>
  );
}

export { ForgotPasswordAuth };
