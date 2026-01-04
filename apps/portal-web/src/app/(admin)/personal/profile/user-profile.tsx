import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";

interface UserProfileProps {
  avatar: string;
  nickname: string;
}

export function UserProfile({ avatar, nickname }: UserProfileProps) {
  return (
    <Card className="border-border shadow-card h-[284px] w-[360px] rounded border-[0.5px] py-5">
      <CardContent className="px-5">
        <Description>
          <DescriptionContent>
            <DescriptionItem label="头像">
              <Avatar className="-mt-1 size-[144px]">
                <AvatarImage src={avatar} alt="avatar" />
              </Avatar>
            </DescriptionItem>
            <DescriptionItem data-cy="user-nickname" label="昵称">
              {nickname}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardContent>
    </Card>
  );
}
