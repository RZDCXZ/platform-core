"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function SearchButton() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <div>
          <Button
            aria-label="Search button"
            className="!border-base-content/20 hover:!bg-base-content/20 hidden! justify-start! hover:border-transparent! sm:flex! h-9 w-48 items-center gap-3"
            size="sm"
            variant="outline"
          >
            <Search className="!text-base-content/60" size={15} />
            <span className="!text-base-content/60">Search</span>
          </Button>
          <Button
            aria-label="Search button"
            className="!border-base-content/20 hover:!bg-base-content/20 flex! hover:border-transparent! sm:hidden!"
            size="sm"
            variant="outline"
          >
            <Search className="text-base-content/60" size={15} />
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent>
        <div className="rounded-box flex flex-row items-center p-2 px-5">
          <Search className="text-base-content/70" size={18} />
          <Input
            className="focus:border-transparent! focus:outline-0! w-full text-base"
            placeholder="Search along dashboard"
          />
          <form method="dialog">
            <Button aria-label="Close search modal" color="ghost" size="sm">
              <X size={16} />
            </Button>
          </form>
        </div>
        <div className="border-base-content/10 border-t" />
      </DialogContent>
    </Dialog>
  );
}
