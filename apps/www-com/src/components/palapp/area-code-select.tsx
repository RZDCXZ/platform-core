import { useEffect, useState } from "react";

import { Listbox } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import { useParams } from "next/navigation";

import type { Region } from "src/features/auth";

import { AreaSelector } from "../area-selector";

interface AreaCodeSelectProps {
  onChange: (code?: string) => void;
  className?: string;
  optionClassName?: string;
  placeholder?: string;
  regions: Region[];
  dict: any;
}

export function AreaCodeSelect({
  onChange,
  className,
  regions,
  dict,
}: AreaCodeSelectProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const { lang } = useParams();
  const [showAreaSelector, setShowAreaSelector] = useState<boolean>(false);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const defaultCode = query.get("code") || (lang === "zh" ? "CN" : "US");

    const defaultRegion = regions.find((region) => region.code === defaultCode);
    if (defaultRegion) {
      selectRegion(defaultRegion);
    }
  }, [lang]);

  const selectRegion = (region?: Region) => {
    if (region) {
      setSelected(`${region.dialingPrefix},${region.nameEn}`);
      onChange(region.dialingPrefix);
    }
    setShowAreaSelector(false);
  };

  if (showAreaSelector) {
    return (
      <AreaSelector
        dict={dict}
        lang={lang as string}
        onChange={(region) => {
          selectRegion(region);
        }}
        regions={regions}
      />
    );
  }

  return (
    <div className={className}>
      <Listbox>
        <div className="relative h-full">
          <Listbox.Button
            className="w-24 relative h-full rounded-[8px] focus:outline-none shadow-none flex justify-between items-center gap-3 pr-3"
            onClick={() => {
              setShowAreaSelector(true);
            }}
          >
            <div className="truncate text-left">{selected?.split(",")[0]}</div>
            <ChevronDownIcon aria-hidden="true" className="h-[24px] w-[24px]" />
          </Listbox.Button>
        </div>
      </Listbox>
    </div>
  );
}
