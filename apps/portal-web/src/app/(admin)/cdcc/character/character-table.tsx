"use client";

import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";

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
      <CardBody>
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
      </CardBody>
    </Card>
  );
}

export { CharacterTable };
