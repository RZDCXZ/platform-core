"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";

import { characterColumns } from "./character-columns";
import { useCharacters } from "./use-character";

function CharacterTable() {
  const {
    characters,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useCharacters();

  const columns = characterColumns();

  return (
    <Card>
      <CardContent>
        <ControlledDataTable
          columns={columns}
          data={characters}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
        />
      </CardContent>
    </Card>
  );
}

export { CharacterTable };
