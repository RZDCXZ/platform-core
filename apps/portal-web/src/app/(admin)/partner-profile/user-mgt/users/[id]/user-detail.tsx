import { Badge } from "@repo/ui/badge";
import { Card, CardBody } from "@repo/ui/cards";
import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@repo/ui/description";

import { getRoleText } from "@/features/role";
import type { User } from "@/features/user";

function UserDetail({ user }: { user: User }) {
  return (
    <Card>
      <CardBody>
        <Description>
          <DescriptionContent className="lg:grid-cols-2">
            <DescriptionItem key="1" label="邮箱:">
              {user.email || "--"}
            </DescriptionItem>
            <DescriptionItem key="2" label="角色:">
              {user.roles?.length
                ? user.roles.map((role, index) => (
                    <Badge
                      className="!text-base-content/80 mr-2 mb-2"
                      key={`role-${index + 1}`}
                      size="md"
                    >
                      {getRoleText(role)}
                    </Badge>
                  ))
                : "--"}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardBody>
    </Card>
  );
}

export { UserDetail };
