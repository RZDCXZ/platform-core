import {
  Description,
  DescriptionContent,
  DescriptionItem,
} from "@/components/description";
import { Card, CardContent } from "@/components/ui/card";
import type { Namespace } from "@/features/namespace";

function NamesapceDetail({ namespace }: { namespace: Namespace }) {
  return (
    <Card className="w-[360px] rounded-lg py-5">
      <CardContent>
        <Description>
          <DescriptionContent>
            <DescriptionItem key="1" label="简称:">
              {namespace.key || "--"}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardContent>
    </Card>
  );
}

export { NamesapceDetail };
