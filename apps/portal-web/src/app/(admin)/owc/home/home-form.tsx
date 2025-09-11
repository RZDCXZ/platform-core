"use client";

import { Form } from "@/components/ui/form";

import { HomeContent } from "./home-content";
import { HomeToolbar } from "./home-toolbar";
import { useHome } from "./use-home";

export function HomeForm() {
  const { form } = useHome();

  return (
    <Form {...form}>
      <HomeToolbar />
      <HomeContent />
    </Form>
  );
}
