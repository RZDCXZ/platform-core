import React from "react";

import { Avatar } from "@repo/ui/avatar";
import { Card, CardBody } from "@repo/ui/cards";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@repo/ui/description";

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
              <Avatar
                data-cy="user-avatar"
                shape="circle"
                size={100}
                src={avatar}
              />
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
