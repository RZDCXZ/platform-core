import { User } from "@haivivi/auth-sdk-ts";
import { Empty, Select, SelectProps, Spin } from "antd";
import { debounce, isEmpty } from "lodash";
import { useEffect, useMemo, useRef, useState } from "react";

import { useApi } from "src/lib/react-api";
import { auth, listUsersByIds } from "src/services";

interface DebounceSelectProps extends SelectProps {
  debounceTimeout?: number;
}

export function AsyncAdminUserSelect({ debounceTimeout = 800, ...props }: DebounceSelectProps) {
  const [, listUsers] = useApi(auth.listUsers);
  const [, getUser] = useApi(auth.getUser);

  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);
  const fetchRef = useRef(0);

  const getOptions = (values: User[]) =>
    values.map((item) => ({
      label: item.username + " (" + item.phone + " / " + item.email + ")",
      value: item.id,
    }));

  const fetchUserList = async (input: string) => {
    if (input) {
      return listUsers({ username: input }).then((res) => getOptions(res));
    }
  };

  const debounceFetcher = useMemo(() => {
    const loadOptions = (value: string) => {
      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);

      fetchUserList(value).then((newOptions) => {
        if (fetchId !== fetchRef.current) {
          return;
        }

        setOptions(newOptions);
        setFetching(false);
      });
    };

    return debounce(loadOptions, debounceTimeout);
  }, [debounceTimeout]);

  useEffect(() => {
    const { value } = props;
    if (value) {
      getUser({ userId: value.toString() }).then((res) => setOptions(getOptions([res])));
    }
  }, []);

  return (
    <Select
      showSearch
      filterOption={false}
      onSearch={debounceFetcher}
      notFoundContent={
        fetching ? <Spin size="small" /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="找不到该用户" />
      }
      {...props}
      options={options}
    />
  );
}

interface DebounceMultiSelectProps extends DebounceSelectProps {
  disabledId?: string;
}

export function AsyncAdminUserMultiSelect({ debounceTimeout = 800, ...props }: DebounceMultiSelectProps) {
  const [, listUsers] = useApi(auth.listUsers);
  const [, getUsers] = useApi(listUsersByIds);

  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);
  const fetchRef = useRef(0);

  const getOptions = (values: User[] = []) => {
    const { disabledId } = props;
    let options = values;
    if (disabledId) {
      options = values.filter((item) => item.id !== disabledId);
    }

    return options.map((item) => ({
      label: item.username,
      value: item.id,
    }));
  };

  const fetchUserList = async (input: string) => {
    if (input) {
      return listUsers({ username_like: input }).then((res) => getOptions(res));
    }
  };

  const debounceFetcher = useMemo(() => {
    const loadOptions = (value: string) => {
      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);

      fetchUserList(value).then((newOptions) => {
        if (fetchId !== fetchRef.current) {
          return;
        }

        setOptions(newOptions);
        setFetching(false);
      });
    };

    return debounce(loadOptions, debounceTimeout);
  }, [debounceTimeout]);

  useEffect(() => {
    const { value = [] } = props;
    if (!isEmpty(value)) {
      getUsers(value).then((res) => setOptions(getOptions(res)));
    }
  }, []);

  return (
    <Select
      mode="multiple"
      showSearch
      filterOption={false}
      onSearch={debounceFetcher}
      notFoundContent={
        fetching ? <Spin size="small" /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="找不到该用户" />
      }
      {...props}
      options={options}
    />
  );
}
