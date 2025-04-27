import {
  MultiSourceUploader as BaseMultiSourceUploader,
  MultiSourceUploaderProp as BaseMultiSourceUploaderProp,
} from 'src/components/uploader';

export interface MultiSourceUploaderProp extends BaseMultiSourceUploaderProp {
  // assetFetchRequest?: ListAssetRequest;
}

export function MultiSourceUploader(props: MultiSourceUploaderProp) {
  const {
    // assetFetchRequest = {},
    ...restProps
  } = props;
  // const [, listAsset] = useQuery(pms.listAsset);
  // const assetFetch = async (keywords: string) => {
  //   return listAsset({
  //     _limit: 5,
  //     name_like: keywords,
  //     ...assetFetchRequest,
  //   });
  // };

  return (
    <BaseMultiSourceUploader
      // assetFetch={assetFetch}
      {...restProps}
    />
  );
}
