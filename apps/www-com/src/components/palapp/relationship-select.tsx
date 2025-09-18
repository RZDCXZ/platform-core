"use client";

import { t } from "@lingui/core/macro";
import { FamilyMemberRelationship as PalAppFamilyMemberRelationship } from "src/features/palapp";

interface Relationship {
  value: PalAppFamilyMemberRelationship;
  lable: string;
  icon: string;
}

interface RelationshipSelectProps {
  onChange: (relationship?: PalAppFamilyMemberRelationship) => void;
  relationship?: PalAppFamilyMemberRelationship;
}

export function RelationshipSelect({
  onChange,
  relationship,
}: RelationshipSelectProps) {
  const toggleSelected = (value: PalAppFamilyMemberRelationship) => {
    onChange(relationship === value ? undefined : value);
  };

  const relationships: Relationship[] = [
    {
      value: PalAppFamilyMemberRelationship.MOM,
      lable: t`Mom`,
      icon: "🧑",
    },
    {
      value: PalAppFamilyMemberRelationship.DAD,
      lable: t`Dad`,
      icon: "👨‍🦱",
    },
    {
      value: PalAppFamilyMemberRelationship.GRANDMA,
      lable: t`Grandma`,
      icon: "👵",
    },
    {
      value: PalAppFamilyMemberRelationship.GRANDPA,
      lable: t`Gramdpa`,
      icon: "👴",
    },
    {
      value: PalAppFamilyMemberRelationship.AUNTIE,
      lable: t`Auntie`,
      icon: "👱‍♀️",
    },
    {
      value: PalAppFamilyMemberRelationship.UNCLE,
      lable: t`Uncle`,
      icon: "🧔‍♂️",
    },
    {
      value: PalAppFamilyMemberRelationship.SISTER,
      lable: t`Sister`,
      icon: "👧️",
    },
    {
      value: PalAppFamilyMemberRelationship.BROTHER,
      lable: t`Brother`,
      icon: "👦",
    },
    {
      value: PalAppFamilyMemberRelationship.OTHER,
      lable: t`Others`,
      icon: "👤️",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-[8px]">
      {relationships.map(({ icon, lable, value }, index) => (
        <div
          className={`flex h-[48px] items-center justify-center gap-2 rounded-[8px] ${relationship === value ? "bg-[#94CBFF] text-white" : "bg-[#F5F6F8] text-[#969598]"}`}
          key={`${index + 1}`}
          onClick={() => {
            toggleSelected(value);
          }}
        >
          <div>{icon}</div>
          <div>{lable}</div>
        </div>
      ))}
    </div>
  );
}
