import React from "react";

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
    <Card>
      <CardContent>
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
      </CardContent>
    </Card>
  );
}
