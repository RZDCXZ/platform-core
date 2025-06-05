import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getRoleText } from "@/features/role";
import type { User } from "@/features/user";

function UserDetail({ user }: { user: User }) {
  return (
    <Card className="w-[744px] rounded-lg py-5">
      <CardContent>
        <Description>
          <DescriptionContent>
            <DescriptionItem key="1" label="邮箱:">
              {user.email || "--"}
            </DescriptionItem>
            <DescriptionItem key="2" label="角色:">
              {user.roles?.length
                ? user.roles.map((role, index) => (
                    <Badge
                      className="!text-foreground mb-2 mr-2 rounded-lg"
                      key={`role-${index + 1}`}
                      variant="secondary"
                    >
                      {getRoleText(role)}
                    </Badge>
                  ))
                : "--"}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardContent>
    </Card>
  );
}

export { UserDetail };
