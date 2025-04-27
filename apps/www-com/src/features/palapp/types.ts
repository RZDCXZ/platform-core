export enum FamilyMemberRelationship {
  MOM = "MOM",
  DAD = "DAD",
  GRANDMA = "GRANDMA",
  GRANDPA = "GRANDPA",
  UNCLE = "UNCLE",
  AUNTIE = "AUNTIE",
  SISTER = "SISTER",
  BROTHER = "BROTHER",
  OTHER = "OTHER",
}

export enum InvitationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
}

export type { PalAppInvitation } from "@haivivi/palapp-sdk-ts-fetch";
