import { request } from 'undici';
import FormData from 'form-data';
import { 
  WebhookClientOptions, 
  WebhookInfo, 
  WebhookUpdateData, 
  MessagePayload, 
  FileData, 
  WebhookResponse,
  DiscordMessage,
  EmbedData
} from '../types/interfaces.js';
import { EmbedBuilder } from '../builders/EmbedBuilder.js';
import { 
  isValidWebhookURL, 
  parseWebhookURL, 
  validateMessageContent, 
  validateEmbedData,
  sanitizeFilename,
  getContentType
} from '../utils/helpers.js';
import { 
  DISCORD_API_BASE, 
  DEFAULT_TIMEOUT, 
  DEFAULT_USER_AGENT,
  MESSAGE_LIMITS
} from '../utils/constants.js';

export class WebhookClient {
  private readonly webhookId: string;
  private readonly webhookToken: string;
  private readonly baseURL: string;
  private readonly options: Required<WebhookClientOptions>;

  constructor(webhookURL: string, options: WebhookClientOptions = {}) {
    if (!isValidWebhookURL(webhookURL)) {
      throw new Error('Invalid webhook URL provided');
    }

    const parsed = parseWebhookURL(webhookURL);
    if (!parsed) {
      throw new Error('Could not parse webhook URL');
    }

    this.webhookId = parsed.id;
    this.webhookToken = parsed.token;
    this.baseURL = `${DISCORD_API_BASE}/webhooks/${this.webhookId}/${this.webhookToken}`;

    this.options = {
      userAgent: options.userAgent || DEFAULT_USER_AGENT,
      timeout: options.timeout || DEFAULT_TIMEOUT,
      throwErrors: options.throwErrors ?? true,
    };
  }

  private async makeRequest(
    endpoint: string = '',
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET',
    body?: any,
    headers: Record<string, string> = {}
  ): Promise<any> {
    const url = `${this.baseURL}${endpoint}`;
    
    const requestHeaders: Record<string, string> = {
      'User-Agent': this.options.userAgent,
      ...headers,
    };

    if (body && !(body instanceof FormData)) {
      requestHeaders['Content-Type'] = 'application/json';
    }

    try {
      const response = await request(url, {
        method,
        body: body instanceof FormData ? body : (body ? JSON.stringify(body) : undefined),
        headers: requestHeaders,
        bodyTimeout: this.options.timeout,
        headersTimeout: this.options.timeout,
      });

      const responseBody = await response.body.text();
      let data;

      try {
        data = responseBody ? JSON.parse(responseBody) : null;
      } catch {
        data = responseBody;
      }

      if (response.statusCode >= 400) {
        const error = {
          code: response.statusCode,
          message: data?.message || `HTTP ${response.statusCode}`,
          details: data,
        };

        if (this.options.throwErrors) {
          throw new Error(`Discord API Error: ${error.message} (${error.code})`);
        }

        return { success: false, error };
      }

      return { success: true, data };
    } catch (error) {
      const errorResponse = {
        code: 0,
        message: error instanceof Error ? error.message : 'Unknown error',
        details: error,
      };

      if (this.options.throwErrors) {
        throw error;
      }

      return { success: false, error: errorResponse };
    }
  }

  async send(content: string): Promise<WebhookResponse> {
    const errors = validateMessageContent(content);
    if (errors.length > 0) {
      const error = { code: 400, message: errors.join(', ') };
      if (this.options.throwErrors) {
        throw new Error(`Message validation failed: ${error.message}`);
      }
      return { success: false, error };
    }

    const payload: MessagePayload = { content };
    const result = await this.makeRequest('', 'POST', payload);

    return {
      success: result.success,
      message: result.data,
      error: result.error,
    };
  }

  async sendEmbed(embed: EmbedBuilder | EmbedData): Promise<WebhookResponse> {
    const embedData = embed instanceof EmbedBuilder ? embed.build() : embed;
    
    const errors = validateEmbedData(embedData);
    if (errors.length > 0) {
      const error = { code: 400, message: errors.join(', ') };
      if (this.options.throwErrors) {
        throw new Error(`Embed validation failed: ${error.message}`);
      }
      return { success: false, error };
    }

    const payload: MessagePayload = { embeds: [embedData] };
    const result = await this.makeRequest('', 'POST', payload);

    return {
      success: result.success,
      message: result.data,
      error: result.error,
    };
  }

  async sendEmbeds(embeds: (EmbedBuilder | EmbedData)[]): Promise<WebhookResponse> {
    if (embeds.length > MESSAGE_LIMITS.EMBEDS) {
      const error = { code: 400, message: `Cannot send more than ${MESSAGE_LIMITS.EMBEDS} embeds` };
      if (this.options.throwErrors) {
        throw new Error(error.message);
      }
      return { success: false, error };
    }

    const embedsData = embeds.map(embed => 
      embed instanceof EmbedBuilder ? embed.build() : embed
    );

    for (let i = 0; i < embedsData.length; i++) {
      const errors = validateEmbedData(embedsData[i]);
      if (errors.length > 0) {
        const error = { code: 400, message: `Embed ${i + 1} validation failed: ${errors.join(', ')}` };
        if (this.options.throwErrors) {
          throw new Error(error.message);
        }
        return { success: false, error };
      }
    }

    const payload: MessagePayload = { embeds: embedsData };
    const result = await this.makeRequest('', 'POST', payload);

    return {
      success: result.success,
      message: result.data,
      error: result.error,
    };
  }

  async sendFile(file: FileData, content?: string, embed?: EmbedBuilder | EmbedData): Promise<WebhookResponse> {
    if (content) {
      const errors = validateMessageContent(content);
      if (errors.length > 0) {
        const error = { code: 400, message: errors.join(', ') };
        if (this.options.throwErrors) {
          throw new Error(`Message validation failed: ${error.message}`);
        }
        return { success: false, error };
      }
    }

    const formData = new FormData();
    const filename = sanitizeFilename(file.name);
    const contentType = file.contentType || getContentType(filename);

    if (typeof file.data === 'string') {
      formData.append('files[0]', Buffer.from(file.data), {
        filename,
        contentType,
      });
    } else {
      formData.append('files[0]', file.data, {
        filename,
        contentType,
      });
    }

    const payload: MessagePayload = {};
    if (content) payload.content = content;
    if (embed) {
      const embedData = embed instanceof EmbedBuilder ? embed.build() : embed;
      const errors = validateEmbedData(embedData);
      if (errors.length > 0) {
        const error = { code: 400, message: errors.join(', ') };
        if (this.options.throwErrors) {
          throw new Error(`Embed validation failed: ${error.message}`);
        }
        return { success: false, error };
      }
      payload.embeds = [embedData];
    }

    payload.attachments = [{
      id: '0',
      filename,
      description: file.name,
      size: 0,
      url: '',
      proxy_url: '',
    }];

    formData.append('payload_json', JSON.stringify(payload));

    const result = await this.makeRequest('', 'POST', formData);

    return {
      success: result.success,
      message: result.data,
      error: result.error,
    };
  }

  async sendFiles(files: FileData[], content?: string, embed?: EmbedBuilder | EmbedData): Promise<WebhookResponse> {
    if (content) {
      const errors = validateMessageContent(content);
      if (errors.length > 0) {
        const error = { code: 400, message: errors.join(', ') };
        if (this.options.throwErrors) {
          throw new Error(`Message validation failed: ${error.message}`);
        }
        return { success: false, error };
      }
    }

    const formData = new FormData();
    const attachments: any[] = [];

    files.forEach((file, index) => {
      const filename = sanitizeFilename(file.name);
      const contentType = file.contentType || getContentType(filename);

      if (typeof file.data === 'string') {
        formData.append(`files[${index}]`, Buffer.from(file.data), {
          filename,
          contentType,
        });
      } else {
        formData.append(`files[${index}]`, file.data, {
          filename,
          contentType,
        });
      }

      attachments.push({
        id: index.toString(),
        filename,
        description: file.name,
        size: 0,
        url: '',
        proxy_url: '',
      });
    });

    const payload: MessagePayload = {};
    if (content) payload.content = content;
    if (embed) {
      const embedData = embed instanceof EmbedBuilder ? embed.build() : embed;
      const errors = validateEmbedData(embedData);
      if (errors.length > 0) {
        const error = { code: 400, message: errors.join(', ') };
        if (this.options.throwErrors) {
          throw new Error(`Embed validation failed: ${error.message}`);
        }
        return { success: false, error };
      }
      payload.embeds = [embedData];
    }

    payload.attachments = attachments;
    formData.append('payload_json', JSON.stringify(payload));

    const result = await this.makeRequest('', 'POST', formData);

    return {
      success: result.success,
      message: result.data,
      error: result.error,
    };
  }

  async sendMessage(payload: MessagePayload): Promise<WebhookResponse> {
    if (payload.content) {
      const errors = validateMessageContent(payload.content);
      if (errors.length > 0) {
        const error = { code: 400, message: errors.join(', ') };
        if (this.options.throwErrors) {
          throw new Error(`Message validation failed: ${error.message}`);
        }
        return { success: false, error };
      }
    }

    if (payload.embeds) {
      if (payload.embeds.length > MESSAGE_LIMITS.EMBEDS) {
        const error = { code: 400, message: `Cannot send more than ${MESSAGE_LIMITS.EMBEDS} embeds` };
        if (this.options.throwErrors) {
          throw new Error(error.message);
        }
        return { success: false, error };
      }

      for (let i = 0; i < payload.embeds.length; i++) {
        const errors = validateEmbedData(payload.embeds[i]);
        if (errors.length > 0) {
          const error = { code: 400, message: `Embed ${i + 1} validation failed: ${errors.join(', ')}` };
          if (this.options.throwErrors) {
            throw new Error(error.message);
          }
          return { success: false, error };
        }
      }
    }

    const result = await this.makeRequest('', 'POST', payload);

    return {
      success: result.success,
      message: result.data,
      error: result.error,
    };
  }

  async getInfo(): Promise<WebhookInfo | null> {
    const result = await this.makeRequest('', 'GET');
    return result.success ? result.data : null;
  }

  async updateInfo(data: WebhookUpdateData): Promise<WebhookInfo | null> {
    const result = await this.makeRequest('', 'PATCH', data);
    return result.success ? result.data : null;
  }

  async delete(): Promise<boolean> {
    const result = await this.makeRequest('', 'DELETE');
    return result.success;
  }

  async editMessage(messageId: string, payload: MessagePayload): Promise<DiscordMessage | null> {
    if (payload.content) {
      const errors = validateMessageContent(payload.content);
      if (errors.length > 0) {
        if (this.options.throwErrors) {
          throw new Error(`Message validation failed: ${errors.join(', ')}`);
        }
        return null;
      }
    }

    const result = await this.makeRequest(`/messages/${messageId}`, 'PATCH', payload);
    return result.success ? result.data : null;
  }

  async deleteMessage(messageId: string): Promise<boolean> {
    const result = await this.makeRequest(`/messages/${messageId}`, 'DELETE');
    return result.success;
  }

  get url(): string {
    return `https://discord.com/api/webhooks/${this.webhookId}/${this.webhookToken}`;
  }

  get id(): string {
    return this.webhookId;
  }

  get token(): string {
    return this.webhookToken;
  }
}