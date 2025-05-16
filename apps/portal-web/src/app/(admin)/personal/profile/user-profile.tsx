import { Card, CardBody } from "@repo/ui/cards";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@repo/ui/description";
import React from "react";

import { Avatar, AvatarImage } from "@/components/ui/avatar";

interface UserProfileProps {
  avatar: string;
  nickname: string;
}

export function UserProfile({ avatar, nickname }: UserProfileProps) {
  return (
    <Card>
      <CardBody>
        <Description>
          <DescriptionContent className="lg:grid-cols-2">
            <DescriptionItem label="头像:">
              <Avatar className="size-[100px]">
                <AvatarImage src={avatar} alt="avatar" />
              </Avatar>
            </DescriptionItem>
            <DescriptionItem data-cy="user-nickname" label="昵称:">
              {nickname}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardBody>
    </Card>
  );
}
