"use client";

import { Form } from "@/components/ui/form";

import { PolicyContent } from "./policy-content";
import { PolicyToolbar } from "./policy-toolbar";
import { usePolicy } from "./use-policy";

export function PolicyForm() {
  const { form } = usePolicy();

  return (
    <Form {...form}>
      <PolicyToolbar />
      <PolicyContent />
    </Form>
  );
}
