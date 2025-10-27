"use server";

import { palapp } from "src/lib/sdk";

export const getInvitation = async (invitationId: string) => {
  const res = await palapp.getInvitation({ path: { invitationId } });

  if (res.response.status !== 200) {
    throw new Error("Failed to get invitation data");
  }

  return res.data;
};

export const acceptInviteVdFamilyMember = async (
  req: palapp.AcceptInviteVdFamilyMemberData,
  token: string,
) => {
  const res = await palapp.acceptInviteVdFamilyMember({
    ...req,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data;
};
