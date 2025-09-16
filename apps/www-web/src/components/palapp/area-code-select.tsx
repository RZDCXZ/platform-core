import { Listbox } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { LANGUAGES } from "src/lib/i18n";
import { AreaSelector } from "../area-selector";

import type { Region } from "src/features/auth";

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
    const defaultCode = query.get("code") || (lang === LANGUAGES.ZH ? "CN" : "US");

    const defaultRegion = regions.find((region) => region.code === defaultCode);
    if (defaultRegion) {
      selectRegion(defaultRegion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题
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
            className="focus:outline-hidden relative flex h-full w-24 items-center justify-between gap-3 rounded-[8px] pr-3 shadow-none"
            onClick={() => {
              setShowAreaSelector(true);
            }}
          >
            <div className="truncate text-left">{selected?.split(",")[0]}</div>
            <ChevronDownIcon aria-hidden="true" className="size-[24px]" />
          </Listbox.Button>
        </div>
      </Listbox>
    </div>
  );
}
