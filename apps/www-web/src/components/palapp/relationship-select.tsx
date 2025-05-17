"use client";

import React from "react";
import { FamilyMemberRelationship as PalAppFamilyMemberRelationship } from "src/features/palapp";

interface Relationship {
  value: PalAppFamilyMemberRelationship;
  lable: string;
  icon: string;
}

interface RelationshipSelectProps {
  onChange: (relationship?: PalAppFamilyMemberRelationship) => void;
  relationship?: PalAppFamilyMemberRelationship;
  dict: any;
}

const initRelationships: Relationship[] = [
  {
    value: PalAppFamilyMemberRelationship.MOM,
    lable: "Mom",
    icon: "🧑",
  },
  {
    value: PalAppFamilyMemberRelationship.DAD,
    lable: "Dad",
    icon: "👨‍🦱",
  },
  {
    value: PalAppFamilyMemberRelationship.GRANDMA,
    lable: "Grandma",
    icon: "👵",
  },
  {
    value: PalAppFamilyMemberRelationship.GRANDPA,
    lable: "Gramdpa",
    icon: "👴",
  },
  {
    value: PalAppFamilyMemberRelationship.AUNTIE,
    lable: "Auntie",
    icon: "👱‍♀️",
  },
  {
    value: PalAppFamilyMemberRelationship.UNCLE,
    lable: "Uncle",
    icon: "🧔‍♂️",
  },
  {
    value: PalAppFamilyMemberRelationship.SISTER,
    lable: "Sister",
    icon: "👧️",
  },
  {
    value: PalAppFamilyMemberRelationship.BROTHER,
    lable: "Brother",
    icon: "👦",
  },
  {
    value: PalAppFamilyMemberRelationship.OTHER,
    lable: "Others",
    icon: "👤️",
  },
];

export function RelationshipSelect({
  onChange,
  relationship,
  dict,
}: RelationshipSelectProps) {
  const toggleSelected = (value: PalAppFamilyMemberRelationship) => {
    onChange(relationship === value ? undefined : value);
  };
  return (
    <div className="grid grid-cols-2 gap-[8px]">
      {initRelationships.map(({ icon, lable, value }, index) => (
        <div
          className={`flex h-[48px] items-center justify-center gap-2 rounded-[8px] ${relationship === value ? "bg-[#94CBFF] text-white" : "bg-[#F5F6F8] text-[#969598]"}`}
          key={`${index + 1}`}
          onClick={() => {
            toggleSelected(value);
          }}
        >
          <div>{icon}</div>
          <div>{dict[lable]}</div>
        </div>
      ))}
    </div>
  );
}
