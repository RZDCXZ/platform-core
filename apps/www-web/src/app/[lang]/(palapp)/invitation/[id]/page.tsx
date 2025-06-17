import dayjs from "dayjs";
import { InvitationInvalid } from "src/components/palapp/invitation-invalid";
import { Invitation } from "src/components/palapp/invitation-page";
import { getDictionary } from "src/dictionaries";
import { getRegionsData } from "src/features/auth";
import {
  acceptInviteVdFamilyMember,
  getInvitation as getInvitationApi,
  InvitationStatus,
  type AcceptInviteVdFamilyMemberData as AcceptInviteVdFamilyMemberRequest,
  type PalAppInvitation,
} from "src/features/palapp";

interface ComponentProps {
  params: Promise<{
    lang: string;
    id: string;
  }>;
}

const getInvitation = async (id: string): Promise<PalAppInvitation | null> => {
  try {
    return await getInvitationApi(id);
  } catch (error) {
    return null;
  }
};

export default async function InvitationPage(props: ComponentProps) {
  const params = await props.params;

  const { lang, id } = params;

  const dict = await getDictionary(lang);
  const invitation = await getInvitation(id);

  const handleAccept = async (
    authToken: string,
    req: AcceptInviteVdFamilyMemberRequest,
  ) => {
    "use server";
    try {
      await acceptInviteVdFamilyMember(req, authToken);
      return true;
    } catch (error) {
      return false;
    }
  };

  if (
    !invitation ||
    invitation.status !== InvitationStatus.PENDING ||
    dayjs(invitation.expireAt) <= dayjs()
  ) {
    return <InvitationInvalid dict={dict} />;
  }

  const regions = await getRegionsData();

  return (
    <div className="h-full w-full max-w-[480px] p-6">
      <Invitation
        dict={dict}
        invitation={invitation}
        lang={lang}
        onAccept={handleAccept}
        regions={regions}
      />
    </div>
  );
}
