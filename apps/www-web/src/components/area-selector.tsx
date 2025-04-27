"use client";

import { Fragment, useEffect, useState } from "react";

import { ArrowLeftIcon, MagnifyingGlassIcon } from "@heroicons/react/20/solid";
import lodash from "lodash";

import type { Region } from "src/features/auth";

interface ComponentProps {
  regions: Region[];
  lang: string;
  dict: any;
  onChange: (region?: Region) => void;
}

export function AreaSelector({
  regions,
  lang,
  dict,
  onChange,
}: ComponentProps) {
  const [regionGroups, setRegionGroups] = useState<Record<string, Region[]>>(
    {},
  );
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    let regionList = lodash.cloneDeep(regions);
    if (lang === "zh") {
      regionList = lodash.orderBy(regions, ["namePinyin"], ["asc"]);
      if (search) {
        regionList = regionList.filter((item) => item.nameZh.includes(search));
      }
      setRegionGroups(
        lodash.groupBy(regionList, (item) => item.namePinyin[0].toUpperCase()),
      );
    } else {
      regionList = lodash.orderBy(regions, ["nameEn"], ["asc"]);
      if (search) {
        regionList = regionList.filter((item) =>
          item.nameEn.toLowerCase().includes(search.toLowerCase()),
        );
      }
      setRegionGroups(
        lodash.groupBy(regionList, (item) => item.nameEn[0].toUpperCase()),
      );
    }
  }, [search]);

  // 排序 regionGroups 的 key
  const regionKeys = Object.keys(regionGroups).sort();

  return (
    <div className="flex flex-col absolute h-dvh w-full bg-white left-0 top-0 px-[24px] py-[24px]">
      <div className="flex height-[44px]">
        <div>
          <ArrowLeftIcon
            className="size-6"
            onClick={() => {
              onChange();
            }}
          />
        </div>
        <div className="grow text-center">{dict["Select area code"]}</div>
        <div />
      </div>
      <div className="border rounded-full flex px-4 py-2 mt-4 items-center h-[48px] border-[#D4D4D4]">
        <MagnifyingGlassIcon className="size-6 text-[#D4D4D4]" />
        <input
          className="border-none focus:ring-0 grow text-[#797979] placeholder:text-center"
          onChange={(e) => {
            setSearch(e.target.value);
          }}
          placeholder={dict.Search}
          type="text"
        />
      </div>
      <div className="grow overflow-y-auto mt-6">
        {regionKeys.map((group) => {
          const groupRegions = regionGroups[group];

          return (
            <Fragment key={group}>
              {search ? null : (
                <div className="flex border-b h-[52px] p-4 text-[#2D2B31] text-[15px] sticky top-0 bg-white opacity-90">
                  <div className="grow">{group}</div>
                </div>
              )}
              {groupRegions.map((region) => (
                <div
                  className="flex border-b h-[52px] p-4 text-[#2D2B31] text-[15px]"
                  key={region.code}
                  onClick={() => {
                    onChange(region);
                  }}
                >
                  <div className="grow">
                    {lang === "zh" ? region.nameZh : region.nameEn}
                  </div>
                  <div>{region.dialingPrefix}</div>
                </div>
              ))}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
