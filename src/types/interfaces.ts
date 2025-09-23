export interface WebhookClientOptions {
  userAgent?: string;
  timeout?: number;
  throwErrors?: boolean;
}

export interface WebhookInfo {
  id: string;
  type: number;
  name: string | null;
  avatar: string | null;
  channel_id: string;
  guild_id: string;
  application_id: string | null;
  user?: {
    id: string;
    username: string;
    discriminator: string;
    avatar: string | null;
  };
}

export interface WebhookUpdateData {
  name?: string;
  avatar?: string;
}

export interface EmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface EmbedAuthor {
  name: string;
  url?: string;
  icon_url?: string;
  proxy_icon_url?: string;
}

export interface EmbedFooter {
  text: string;
  icon_url?: string;
  proxy_icon_url?: string;
}

export interface EmbedImage {
  url: string;
  proxy_url?: string;
  height?: number;
  width?: number;
}

export interface EmbedThumbnail {
  url: string;
  proxy_url?: string;
  height?: number;
  width?: number;
}

export interface EmbedProvider {
  name?: string;
  url?: string;
}

export interface EmbedVideo {
  url?: string;
  proxy_url?: string;
  height?: number;
  width?: number;
}

export interface EmbedData {
  title?: string;
  type?: string;
  description?: string;
  url?: string;
  timestamp?: string;
  color?: number;
  footer?: EmbedFooter;
  image?: EmbedImage;
  thumbnail?: EmbedThumbnail;
  video?: EmbedVideo;
  provider?: EmbedProvider;
  author?: EmbedAuthor;
  fields?: EmbedField[];
}

export interface FileData {
  name: string;
  data: Buffer | Uint8Array | string;
  contentType?: string;
}

export interface MessagePayload {
  content?: string;
  username?: string;
  avatar_url?: string;
  tts?: boolean;
  embeds?: EmbedData[];
  allowed_mentions?: AllowedMentions;
  components?: MessageComponent[];
  files?: FileData[];
  payload_json?: string;
  attachments?: Attachment[];
  flags?: number;
  thread_name?: string;
}

export interface AllowedMentions {
  parse?: ('roles' | 'users' | 'everyone')[];
  roles?: string[];
  users?: string[];
  replied_user?: boolean;
}

export interface MessageComponent {
  type: number;
  components?: MessageComponent[];
  style?: number;
  label?: string;
  emoji?: {
    id?: string;
    name?: string;
    animated?: boolean;
  };
  custom_id?: string;
  url?: string;
  disabled?: boolean;
}

export interface Attachment {
  id: string;
  filename: string;
  description?: string;
  content_type?: string;
  size: number;
  url: string;
  proxy_url: string;
  height?: number;
  width?: number;
  ephemeral?: boolean;
}

export interface DiscordMessage {
  id: string;
  type: number;
  content: string;
  channel_id: string;
  author: {
    id: string;
    username: string;
    discriminator: string;
    avatar: string | null;
    bot?: boolean;
  };
  attachments: Attachment[];
  embeds: EmbedData[];
  mentions: any[];
  mention_roles: string[];
  pinned: boolean;
  mention_everyone: boolean;
  tts: boolean;
  timestamp: string;
  edited_timestamp: string | null;
  flags?: number;
  components?: MessageComponent[];
  webhook_id?: string;
}

export interface WebhookResponse {
  success: boolean;
  message?: DiscordMessage;
  error?: {
    code: number;
    message: string;
    details?: any;
  };
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  resetAfter: number;
  bucket?: string;
}

export type ColorResolvable = 
  | number 
  | string 
  | 'DEFAULT' 
  | 'WHITE' 
  | 'AQUA' 
  | 'GREEN' 
  | 'BLUE' 
  | 'YELLOW' 
  | 'PURPLE' 
  | 'LUMINOUS_VIVID_PINK' 
  | 'FUCHSIA' 
  | 'GOLD' 
  | 'ORANGE' 
  | 'RED' 
  | 'GREY' 
  | 'NAVY' 
  | 'DARK_AQUA' 
  | 'DARK_GREEN' 
  | 'DARK_BLUE' 
  | 'DARK_PURPLE' 
  | 'DARK_VIVID_PINK' 
  | 'DARK_GOLD' 
  | 'DARK_ORANGE' 
  | 'DARK_RED' 
  | 'DARK_GREY' 
  | 'DARKER_GREY' 
  | 'LIGHT_GREY' 
  | 'DARK_NAVY' 
  | 'BLURPLE' 
  | 'GREYPLE' 
  | 'DARK_BUT_NOT_BLACK' 
  | 'NOT_QUITE_BLACK' 
  | 'RANDOM';