"use client";

import { Form } from "@/components/ui/form";

import { CocomateContent } from "./cocomate-content";
import { CocomateToolbar } from "./cocomate-toolbar";
import { useCocomate } from "./use-cocomate";

export function CocomateForm() {
  const { form } = useCocomate();

  return (
    <Form {...form}>
      <CocomateToolbar />
      <CocomateContent />
    </Form>
  );
}
