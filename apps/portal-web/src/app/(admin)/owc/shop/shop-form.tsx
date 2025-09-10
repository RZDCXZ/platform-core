"use client";

import { Form } from "@/components/ui/form";

import { ShopContent } from "./shop-content";
import { ShopToolbar } from "./shop-toolbar";
import { useShop } from "./use-shop";

export function ShopForm() {
  const { form } = useShop();

  return (
    <Form {...form}>
      <ShopToolbar />
      <ShopContent />
    </Form>
  );
}
