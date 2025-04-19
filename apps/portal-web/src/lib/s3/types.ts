export interface UploadedFile {
  /**
   * 描述
   */
  desc?: string;

  /**
   * 文件名称
   */
  name?: string;

  /**
   * 地址, 例如
   *
   * `https://oss.aliyun.com/uploads/2020/01/01/xxx.jpg`
   */
  url: string;
}
