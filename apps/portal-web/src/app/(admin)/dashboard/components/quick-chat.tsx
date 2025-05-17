"use client";

import { formatted } from "@repo/ts-utils/helpers";
import { cn } from "@repo/ui/helpers";
import { MessagesSquare } from "@repo/ui/icons";
import { maskClassesFn } from "@repo/ui/mask";
import Image from "next/image";

import { useEcommerceDashboard } from "@/app/(admin)/dashboard/use-ecommerce-dashboard";
import { Card, CardContent } from "@/components/ui/card";

function DashboardQuickChat() {
  const { recentMessages } = useEcommerceDashboard();

  return (
    <Card className="bg-base-100">
      <CardContent>
        <div className="flex items-center gap-3">
          <MessagesSquare className="text-base-content/80" size={16} />
          <span className="font-medium">Quick Chat</span>
        </div>
        <div className="mt-2">
          {recentMessages.slice(0, 4).map((chat, index) => (
            <div
              className="rounded-box hover:bg-base-content/10 active:bg-base-content/15 flex cursor-pointer gap-4 bg-transparent p-2.5 transition-all active:scale-[.98]"
              key={`${index + 1}`}
            >
              <Image
                alt="chat image"
                className={cn(
                  "bg-base-content/10 size-10 p-0.5",
                  maskClassesFn({ variant: "squircle" }),
                )}
                height={40}
                src={chat.image}
                width={40}
              />

              <div className="grow">
                <div className="flex">
                  <p className="grow font-medium">{chat.name}</p>
                  <span className="text-base-content/60 text-xs">
                    {formatted(chat.date, { format: "hh:mm A" })}
                  </span>
                </div>
                <p className="text-base-content/80 line-clamp-1 text-ellipsis text-sm/none">
                  {chat.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export { DashboardQuickChat };
