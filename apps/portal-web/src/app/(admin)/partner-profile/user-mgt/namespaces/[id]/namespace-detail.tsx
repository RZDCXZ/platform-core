import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Namespace } from "@/features/namespace";
import { getRoleText } from "@/features/role";

function NamesapceDetail({ namespace }: { namespace: Namespace }) {
  return (
    <Card className="w-[360px] rounded-lg py-5">
      <CardContent>
        <Description>
          <DescriptionContent>
            <DescriptionItem key="1" label="ID:">
              {namespace.key || "--"}
            </DescriptionItem>
            <DescriptionItem key="2" label="默认角色:">
              {namespace.registerDefaultRoles?.length
                ? namespace.registerDefaultRoles.map((role, index) => (
                    <Badge
                      className="!text-foreground mr-2 rounded-lg"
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

export { NamesapceDetail };
