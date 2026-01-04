import { ChatTopic } from "@haivivi/pal-sdk-ts";
import { Empty, Select, SelectProps, Spin } from "antd";
import { isMongoId } from "class-validator";
import { debounce } from "lodash";
import { useEffect, useMemo, useRef, useState } from "react";

import { useApi } from "src/lib/react-api";
import { pal } from "src/services";

import { useChatTopicList } from "./crud";

export function ChatTopicSelect(props: SelectProps) {
  const [{ result: chatTopics = [] }] = useChatTopicList({
    _limit: 1000,
  });
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props} allowClear>
      {chatTopics.map((chatTopic) => (
        <Select.Option key={chatTopic.id} value={chatTopic.id} item={chatTopic}>
          {chatTopic.title}
        </Select.Option>
      ))}
    </Select>
  );
}

interface DebounceSelectProps extends SelectProps {
  debounceTimeout?: number;
}

export function AsyncChatTopicSelect({ debounceTimeout = 800, ...props }: DebounceSelectProps) {
  const [, listChatTopics] = useApi(pal.listChatTopics);
  const [, getChatTopic] = useApi(pal.getChatTopic);

  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);
  const fetchRef = useRef(0);
  function validateInput(input: string) {
    if (isMongoId(input)) {
      return "id";
    }
    return "title_like";
  }
  const getOptions = (values: ChatTopic[]) => {
    return values.map((item) => ({
      label: item.title,
      value: item.id,
      data: item,
    }));
  };
  const fetchChatTopicList = async (input) => {
    const ret = validateInput(input);
    if (ret) {
      return listChatTopics({ [ret]: input }).then((res) => getOptions(res));
    }
  };

  const debounceFetcher = useMemo(() => {
    const loadOptions = (value: string) => {
      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);

      fetchChatTopicList(value).then((newOptions) => {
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
      getChatTopic({ chatTopicId: value.toString() }).then((res) => setOptions([getOptions([res])[0]]));
    }
  }, []);

  return (
    <Select
      showSearch
      allowClear
      filterOption={false}
      onSearch={debounceFetcher}
      notFoundContent={
        fetching ? <Spin size="small" /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="找不到该角色" />
      }
      {...props}
      options={options}
      onClear={() => {
        setOptions([]);
      }}
    />
  );
}
