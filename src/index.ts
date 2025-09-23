export { WebhookClient } from './client/WebhookClient.js';
export { EmbedBuilder } from './builders/EmbedBuilder.js';

import { WebhookClient } from './client/WebhookClient.js';

export type {
  WebhookClientOptions,
  WebhookInfo,
  WebhookUpdateData,
  EmbedData,
  EmbedField,
  EmbedAuthor,
  EmbedFooter,
  EmbedImage,
  EmbedThumbnail,
  FileData,
  MessagePayload,
  AllowedMentions,
  MessageComponent,
  Attachment,
  DiscordMessage,
  WebhookResponse,
  RateLimitInfo,
  ColorResolvable,
} from './types/interfaces.js';

export { Colors, EMBED_LIMITS, MESSAGE_LIMITS } from './utils/constants.js';

export {
  resolveColor,
  isValidWebhookURL,
  parseWebhookURL,
  validateEmbedData,
  validateMessageContent,
  isValidURL,
  sanitizeFilename,
  getFileExtension,
  getContentType,
} from './utils/helpers.js';

export default WebhookClient;