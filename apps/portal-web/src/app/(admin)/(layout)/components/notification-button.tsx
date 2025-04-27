import { Button } from "@repo/ui/button";
import { Dropdown, DropdownMenu, DropdownToggle } from "@repo/ui/dropdown";
import { Bell, X } from "@repo/ui/icons";
import { maskClassesFn } from "@repo/ui/mask";
import Image from "next/image";

import avatar1Img from "@/assets/images/avatars/1.png";
import avatar2Img from "@/assets/images/avatars/2.png";
import avatar3Img from "@/assets/images/avatars/3.png";
import avatar4Img from "@/assets/images/avatars/4.png";
import avatar5Img from "@/assets/images/avatars/5.png";

function NotificationButton() {
  return (
    <Dropdown end vertical="bottom">
      <DropdownToggle
        button={false}
        className="ui-btn ui-btn-circle ui-btn-ghost ui-btn-sm"
      >
        <Bell size={20} />
      </DropdownToggle>
      <DropdownMenu className="card card-compact m-1 w-96 p-3 shadow">
        <div className="flex items-center justify-between px-2">
          <p className="text-base font-medium">Notification</p>
          <Button
            color="ghost"
            shape="circle"
            size="sm"
            startIcon={<X size={16} />}
          />
        </div>
        <div className="flex items-center justify-center">
          <div className="rounded-full border border-base-content/10 px-3 text-center">
            <p className="text-xs text-base-content/80">Today</p>
          </div>
        </div>
        <div className="mt-3">
          <div className="my-0.5 flex cursor-pointer items-center gap-3 rounded-box p-1.5 transition-all hover:bg-base-content/5 active:scale-[.98]">
            <Image
              alt=""
              className={`size-9 bg-base-content/10 p-0.5 ${maskClassesFn({ variant: "circle" })}`}
              src={avatar4Img}
            />
            <div className="grow">
              <p className="text-sm">
                Customer has requested a return for item
              </p>
              <p className="text-xs text-base-content/60">1 Hour ago</p>
            </div>
          </div>
          <div className="my-0.5 flex cursor-pointer items-center gap-3 rounded-box p-1.5 transition-all hover:bg-base-content/5 active:scale-[.98]">
            <Image
              alt=""
              className={`size-9 bg-base-content/10 p-0.5 ${maskClassesFn({ variant: "circle" })}`}
              src={avatar5Img}
            />
            <div className="grow">
              <p className="text-sm">
                A new review has been submitted for product
              </p>
              <p className="text-xs text-base-content/60">1 Hour ago</p>
            </div>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-center">
          <div className="rounded-full border border-base-content/10 px-3 text-center">
            <p className="text-xs text-base-content/80">Yesterday</p>
          </div>
        </div>
        <div className="mt-3">
          <div className="my-0.5 flex cursor-pointer items-center gap-3 rounded-box p-1.5 transition-all hover:bg-base-content/5 active:scale-[.98]">
            <Image
              alt=""
              className={`size-9 bg-base-content/10 p-0.5 ${maskClassesFn({ variant: "circle" })}`}
              src={avatar1Img}
            />
            <div className="grow">
              <p className="text-sm">
                {"Prepare for the upcoming weekend promotion "}
              </p>
              <p className="text-xs text-base-content/60">1 Hour ago</p>
            </div>
          </div>
          <div className="my-0.5 flex cursor-pointer items-center gap-3 rounded-box p-1.5 transition-all hover:bg-base-content/5 active:scale-[.98]">
            <Image
              alt=""
              className={`size-9 bg-base-content/10 p-0.5 ${maskClassesFn({ variant: "circle" })}`}
              src={avatar2Img}
            />
            <div className="grow">
              <p className="text-sm">
                {/* eslint-disable-next-line react/no-unescaped-entities -- 模板遗留问题，暂时忽略 */}
                Product 'ABC123' is running low in stock.
              </p>
              <p className="text-xs text-base-content/60">1 Hour ago</p>
            </div>
          </div>
          <div className="my-0.5 flex cursor-pointer items-center gap-3 rounded-box p-1.5 transition-all hover:bg-base-content/5 active:scale-[.98]">
            <Image
              alt=""
              className={`size-9 bg-base-content/10 p-0.5 ${maskClassesFn({ variant: "circle" })}`}
              src={avatar3Img}
            />
            <div className="grow">
              <p className="text-sm">Payment received for Order ID: #67890</p>
              <p className="text-xs text-base-content/60">1 Hour ago</p>
            </div>
          </div>
        </div>
        <hr className="-mx-2 mt-2 border-base-content/10" />
        <div className="flex items-center justify-between pt-2">
          <Button
            className="text-primary hover:bg-primary/10"
            color="ghost"
            size="sm"
          >
            View All
          </Button>
          <Button
            className="text-base-content/80 hover:bg-base-content/10"
            color="ghost"
            size="sm"
          >
            Mark as read
          </Button>
        </div>
      </DropdownMenu>
    </Dropdown>
  );
}

export { NotificationButton };
