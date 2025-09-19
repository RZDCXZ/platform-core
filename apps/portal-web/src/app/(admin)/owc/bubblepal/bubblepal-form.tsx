"use client";

import { Form } from "@/components/ui/form";

import { BubblePalContent } from "./bubblepal-content";
import { BubblePalToolbar } from "./bubblepal-toolbar";
import { useBubblePal } from "./use-bubblepal";

export function BubblepalForm() {
  const { form } = useBubblePal();

  return (
    <Form {...form}>
      <BubblePalToolbar />
      <BubblePalContent />
    </Form>
  );
}
