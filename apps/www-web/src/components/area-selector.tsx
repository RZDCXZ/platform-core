"use client";

import { ArrowLeftIcon, MagnifyingGlassIcon } from "@heroicons/react/20/solid";
import { t } from "@lingui/core/macro";
import { cloneDeep, groupBy, orderBy } from "lodash";
import React, { useEffect, useState } from "react";

import { LANGUAGES } from "src/lib/i18n";
import type { Region } from "src/features/auth";

interface ComponentProps {
  regions: Region[];
  lang: string;
  onChange: (region?: Region) => void;
}

export function AreaSelector({ regions, lang, onChange }: ComponentProps) {
  const [regionGroups, setRegionGroups] = useState<Record<string, Region[]>>(
    {},
  );
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    let regionList = cloneDeep(regions);
    if (lang === LANGUAGES.ZH) {
      regionList = orderBy(regions, ["namePinyin"], ["asc"]);
      if (search) {
        regionList = regionList.filter((item) => item.nameZh.includes(search));
      }
      setRegionGroups(
        groupBy(regionList, (item) => item.namePinyin[0].toUpperCase()),
      );
    } else {
      regionList = orderBy(regions, ["nameEn"], ["asc"]);
      if (search) {
        regionList = regionList.filter((item) =>
          item.nameEn.toLowerCase().includes(search.toLowerCase()),
        );
      }
      setRegionGroups(
        groupBy(regionList, (item) => item.nameEn[0].toUpperCase()),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题
  }, [search]);

  // 排序 regionGroups 的 key
  const regionKeys = Object.keys(regionGroups).sort();

  return (
    <div className="absolute left-0 top-0 flex h-dvh w-full flex-col bg-white p-[24px]">
      <div className="height-[44px] flex">
        <div>
          <ArrowLeftIcon
            className="size-6"
            onClick={() => {
              onChange();
            }}
          />
        </div>
        <div className="grow text-center">{t`Select area code`}</div>
        <div />
      </div>
      <div className="mt-4 flex h-[48px] items-center rounded-full border border-[#D4D4D4] px-4 py-2">
        <MagnifyingGlassIcon className="size-6 text-[#D4D4D4]" />
        <input
          className="grow border-none text-[#797979] placeholder:text-center focus:ring-0"
          onChange={(e) => {
            setSearch(e.target.value);
          }}
          placeholder={t`Search`}
          type="text"
        />
      </div>
      <div className="mt-6 grow overflow-y-auto">
        {regionKeys.map((group) => {
          const groupRegions = regionGroups[group];

          return (
            <React.Fragment key={group}>
              {search ? null : (
                <div className="sticky top-0 flex h-[52px] border-b bg-white p-4 text-[15px] text-[#2D2B31] opacity-90">
                  <div className="grow">{group}</div>
                </div>
              )}
              {groupRegions.map((region) => (
                <div
                  className="flex h-[52px] border-b p-4 text-[15px] text-[#2D2B31]"
                  key={region.code}
                  onClick={() => {
                    onChange(region);
                  }}
                >
                  <div className="grow">
                    {lang === LANGUAGES.ZH ? region.nameZh : region.nameEn}
                  </div>
                  <div>{region.dialingPrefix}</div>
                </div>
              ))}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
