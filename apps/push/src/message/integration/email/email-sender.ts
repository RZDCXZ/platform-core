/**
 * Email sender abstract class
 */
export abstract class EmailSender {
  protected configs: Record<string, any>;

  constructor(configs: Record<string, any>) {
    this.configs = configs;
  }

  /**
   * Send email
   * @param {string} to - recipient email address
   * @param {string} subject - email subject
   * @param {string} htmlContent - email HTML content
   * @return {boolean} - send result
   */
  abstract send(
    to: string,
    subject: string,
    htmlContent: string,
  ): Promise<boolean>;
}
