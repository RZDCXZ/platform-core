export class ClientConnectedDto {
  /**
   * 连接用户名
   */
  username: string;

  /**
   * 连接的时间戳，int64 milliseconds since Unix epoch
   */
  ts: number;

  /**
   * 连接的ip
   */
  ipaddress: string;
}
