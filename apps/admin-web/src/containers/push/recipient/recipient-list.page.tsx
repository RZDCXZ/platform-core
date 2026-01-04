import dayjs from "dayjs";
import { isArray } from "lodash";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ListRecipientQuery, listRecipients, Recipient } from "src/features/push/recipient";
import { useSearch } from "src/hook/search";

import { getRecipientsColumns, ListRequest, SearchValues } from "./recipient.column";
import { pushRecipientSearchItems } from "./recipient.search";

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListRequest = {
  limit: 10,
  offset: 0,
  sort: "-createAt",
};

const toQuery = (props: SearchValues): ListRecipientQuery => {
  const { createdAt, updatedAt, isDeleted, ...rest } = props;

  if (createdAt && isArray(createdAt) && createdAt[0] && createdAt[1]) {
    rest.createAt_gt = dayjs(props.createdAt[0].toISOString()).startOf("minute").toISOString();
    rest.createAt_lte = dayjs(props.createdAt[1].toISOString()).endOf("minute").toISOString();
  } else if (props.createdAt === null) {
    rest.createAt_gte = undefined;
    rest.createAt_lte = undefined;
  }

  return {
    ...defaultQuery,
    ...rest,
    ...(isDeleted === true && { onlyDeleted: true }),
    ...(isDeleted === undefined && { withDeleted: true }),
  };
};

const RecipientListPage: React.FC = () => {
  const nav = useNavigate();
  const [search, setSearch] = useSearch<ListRequest>({
    sort: "-createAt",
  });
  const [data, setData] = React.useState<Recipient[]>([]);
  const [total, setTotal] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [shouldFetch, setShouldFetch] = React.useState<boolean>(true);

  const getRecipients = async () => {
    if (!shouldFetch) return;
    setLoading(true);
    const res = await listRecipients(toQuery(search));
    setData(res.result);
    setTotal(res.total);
    setLoading(false);
    setShouldFetch(false);
  };

  useEffect(() => {
    getRecipients();
  }, [shouldFetch]);

  const handleSearch: SearchFormProps["onSearch"] = (props) => {
    setSearch({ ...search, offset: 0, ...props });
    setShouldFetch(true);
  };
  const handleOpenEditor = () => {
    nav(`/push/recipients/new`);
  };
  const columns = getRecipientsColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={pushRecipientSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={loading}
      />
      <AdTable
        title="收件人管理"
        columns={columns}
        onAddNew={handleOpenEditor}
        loading={loading}
        scroll={{ x: "max-content" }}
        dataSource={data}
        onChange={(props) => {
          const { _limit, _offset, _sort, ...rest } = props;
          handleSearch({
            ...rest,
            limit: _limit,
            offset: _offset,
            sort: _sort as "-createAt" | "createAt" | "updateAt" | "-updateAt",
          });
        }}
        onRefresh={getRecipients}
        pagination={{
          total: total,
          current: toQuery(search).offset / toQuery(search).limit + 1,
          pageSize: toQuery(search).limit,
        }}
      />
    </>
  );
};

export default RecipientListPage;
