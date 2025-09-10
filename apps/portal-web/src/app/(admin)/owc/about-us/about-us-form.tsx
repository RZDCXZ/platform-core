"use client";

import { Form } from "@/components/ui/form";

import { AboutUsContent } from "./about-us-content";
import { AboutUsToolbar } from "./about-us-toolbar";
import { useAboutUs } from "./use-about-us";

export function AboutUsForm() {
  const { form } = useAboutUs();

  return (
    <Form {...form}>
      <AboutUsToolbar />
      <AboutUsContent />
    </Form>
  );
}
