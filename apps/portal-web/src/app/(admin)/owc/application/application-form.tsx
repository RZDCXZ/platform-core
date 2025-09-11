"use client";

import { Form } from "@/components/ui/form";

import { ApplicationContent } from "./application-content";
import { ApplicationToolbar } from "./application-toolbar";
import { useApplication } from "./use-application";

export function ApplicationForm() {
  const { form } = useApplication();

  return (
    <Form {...form}>
      <ApplicationToolbar />
      <ApplicationContent />
    </Form>
  );
}
