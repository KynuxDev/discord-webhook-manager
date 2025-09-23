import { ColorResolvable } from '../types/interfaces.js';
import { Colors } from './constants.js';

export function resolveColor(color: ColorResolvable): number {
  if (typeof color === 'number') {
    return color;
  }

  if (typeof color === 'string') {
    if (color === 'RANDOM') {
      return Math.floor(Math.random() * 0xffffff);
    }

    if (color.startsWith('#')) {
      const parsed = parseInt(color.slice(1), 16);
      if (isNaN(parsed)) {
        return Colors.DEFAULT;
      }
      return parsed;
    }

    if (color.startsWith('0x')) {
      return parseInt(color, 16);
    }

    const colorName = color.toUpperCase() as keyof typeof Colors;
    if (colorName in Colors) {
      return Colors[colorName];
    }

    const parsed = parseInt(color, 10);
    if (!isNaN(parsed)) {
      return parsed;
    }
  }

  return Colors.DEFAULT;
}

export function isValidWebhookURL(url: string): boolean {
  try {
    const parsedURL = new URL(url);
    return (
      parsedURL.hostname === 'discord.com' ||
      parsedURL.hostname === 'discordapp.com'
    ) && parsedURL.pathname.includes('/webhooks/');
  } catch {
    return false;
  }
}

export function parseWebhookURL(url: string): { id: string; token: string } | null {
  if (!isValidWebhookURL(url)) {
    return null;
  }

  try {
    const parsedURL = new URL(url);
    const pathParts = parsedURL.pathname.split('/');
    const webhookIndex = pathParts.indexOf('webhooks');
    
    if (webhookIndex !== -1 && pathParts.length > webhookIndex + 2) {
      return {
        id: pathParts[webhookIndex + 1],
        token: pathParts[webhookIndex + 2],
      };
    }
  } catch {
  }

  return null;
}

export function validateEmbedData(embed: any): string[] {
  const errors: string[] = [];

  if (embed.title && embed.title.length > 256) {
    errors.push('Embed title cannot exceed 256 characters');
  }

  if (embed.description && embed.description.length > 4096) {
    errors.push('Embed description cannot exceed 4096 characters');
  }

  if (embed.fields && embed.fields.length > 25) {
    errors.push('Embed cannot have more than 25 fields');
  }

  if (embed.fields) {
    embed.fields.forEach((field: any, index: number) => {
      if (!field.name || field.name.length === 0) {
        errors.push(`Field ${index + 1} must have a name`);
      }
      if (field.name && field.name.length > 256) {
        errors.push(`Field ${index + 1} name cannot exceed 256 characters`);
      }
      if (!field.value || field.value.length === 0) {
        errors.push(`Field ${index + 1} must have a value`);
      }
      if (field.value && field.value.length > 1024) {
        errors.push(`Field ${index + 1} value cannot exceed 1024 characters`);
      }
    });
  }

  if (embed.footer?.text && embed.footer.text.length > 2048) {
    errors.push('Embed footer text cannot exceed 2048 characters');
  }

  if (embed.author?.name && embed.author.name.length > 256) {
    errors.push('Embed author name cannot exceed 256 characters');
  }

  let totalLength = 0;
  if (embed.title) totalLength += embed.title.length;
  if (embed.description) totalLength += embed.description.length;
  if (embed.footer?.text) totalLength += embed.footer.text.length;
  if (embed.author?.name) totalLength += embed.author.name.length;
  if (embed.fields) {
    embed.fields.forEach((field: any) => {
      if (field.name) totalLength += field.name.length;
      if (field.value) totalLength += field.value.length;
    });
  }

  if (totalLength > 6000) {
    errors.push('Total embed character count cannot exceed 6000 characters');
  }

  return errors;
}

export function validateMessageContent(content: string): string[] {
  const errors: string[] = [];

  if (content.length > 2000) {
    errors.push('Message content cannot exceed 2000 characters');
  }

  return errors;
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function isValidURL(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function sanitizeFilename(filename: string): string {
  return filename.replace(/[<>:"/\\|?*]/g, '_');
}

export function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  return lastDot !== -1 ? filename.slice(lastDot + 1).toLowerCase() : '';
}

export function getContentType(filename: string): string {
  const ext = getFileExtension(filename);
  
  const mimeTypes: Record<string, string> = {
    'png': 'image/png',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'svg': 'image/svg+xml',
    'txt': 'text/plain',
    'json': 'application/json',
    'js': 'application/javascript',
    'html': 'text/html',
    'css': 'text/css',
    'pdf': 'application/pdf',
    'zip': 'application/zip',
    'rar': 'application/x-rar-compressed',
    'mp4': 'video/mp4',
    'mp3': 'audio/mpeg',
    'wav': 'audio/wav',
  };

  return mimeTypes[ext] || 'application/octet-stream';
}