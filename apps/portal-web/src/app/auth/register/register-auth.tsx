"use client";

import { Checkbox } from "@repo/ui/checkbox";
import { FormLabel } from "@repo/ui/form";
import { FormInputPassword, FormInput } from "@repo/ui/forms";
import {
  KeyRound,
  Loader2,
  Mail,
  User,
  UserPlus,
  UserSquare,
} from "@repo/ui/icons";
import Image from "next/image";
import Link from "next/link";
import React from "react";

import googleMiniImage from "@/assets/images/brand-logo/google-mini.svg";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/route";

import { useRegister } from "./use-register";

function RegisterAuth() {
  const { isLoading, control, onSubmit } = useRegister();

  return (
    <>
      <div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="form-control">
            <FormLabel htmlFor="firstName" title="First Name" />
            <FormInput
              borderOffset={false}
              bordered={false}
              className="w-full focus:border-transparent focus:outline-0"
              control={control}
              id="firstName"
              name="firstName"
              placeholder="First Name"
              size="sm"
              startIcon={<User className="text-base-content/80" size={18} />}
            />
          </div>
          <div className="form-control">
            <FormLabel htmlFor="lastName" title="Last Name" />
            <FormInput
              borderOffset={false}
              bordered={false}
              className="w-full focus:border-transparent focus:outline-0"
              control={control}
              id="lastName"
              name="lastName"
              placeholder="Last Name"
              size="sm"
              startIcon={<User className="text-base-content/80" size={18} />}
            />
          </div>
        </div>
        <div className="form-control mt-3">
          <FormLabel htmlFor="username" title="Username" />
          <FormInput
            borderOffset={false}
            bordered={false}
            className="w-full focus:border-transparent focus:outline-0"
            control={control}
            id="username"
            name="username"
            placeholder="Username"
            size="sm"
            startIcon={
              <UserSquare className="text-base-content/80" size={18} />
            }
          />
        </div>
        <div className="form-control mt-3">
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
        <div className="form-control mt-3">
          {/* eslint-disable-next-line jsx-a11y/label-has-associated-control -- 模板遗留问题，暂时忽略 */}
          <label className="label">
            <span className="label-text">Password</span>
          </label>
          <FormInputPassword
            borderOffset={false}
            bordered={false}
            className="w-full focus:border-transparent focus:outline-0"
            control={control}
            name="password"
            placeholder="Password"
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
            <UserPlus size={16} />
          )}
          Register
        </Button>
      </div>
      <div className="mt-4">
        <Button
          className="border-base-content/10 !text-base-content hover:bg-base-content/10 flex w-full items-center gap-3 hover:border-transparent"
          size="sm"
          variant="outline"
        >
          {/* eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- 模板遗留问题，暂时忽略 */}
          <Image alt="" className="size-6" src={googleMiniImage} />
          <span className="text-base">Register with Google</span>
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

export { RegisterAuth };
