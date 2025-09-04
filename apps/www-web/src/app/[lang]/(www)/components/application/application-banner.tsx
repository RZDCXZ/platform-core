"use client";

import { ApplicationDesktop } from "./application-desktop";
import { ApplicationMobile } from "./application-mobile";

export function ApplicationBanner() {
  return (
    <>
      <ApplicationDesktop />
      <ApplicationMobile />
    </>
  );
}
