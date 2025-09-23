import { EmbedData, EmbedField, EmbedAuthor, EmbedFooter, ColorResolvable } from '../types/interfaces.js';
import { resolveColor, validateEmbedData, isValidURL } from '../utils/helpers.js';
import { EMBED_LIMITS } from '../utils/constants.js';

export class EmbedBuilder {
  private data: EmbedData = {};

  constructor(data?: EmbedData) {
    if (data) {
      this.data = { ...data };
    }
  }

  setTitle(title: string): EmbedBuilder {
    if (title.length > EMBED_LIMITS.TITLE) {
      throw new Error(`Embed title cannot exceed ${EMBED_LIMITS.TITLE} characters`);
    }
    this.data.title = title;
    return this;
  }

  setDescription(description: string): EmbedBuilder {
    if (description.length > EMBED_LIMITS.DESCRIPTION) {
      throw new Error(`Embed description cannot exceed ${EMBED_LIMITS.DESCRIPTION} characters`);
    }
    this.data.description = description;
    return this;
  }

  setURL(url: string): EmbedBuilder {
    if (!isValidURL(url)) {
      throw new Error('Invalid URL provided');
    }
    this.data.url = url;
    return this;
  }

  setTimestamp(timestamp?: Date | string | number): EmbedBuilder {
    if (timestamp === undefined) {
      this.data.timestamp = new Date().toISOString();
    } else if (timestamp instanceof Date) {
      this.data.timestamp = timestamp.toISOString();
    } else if (typeof timestamp === 'string') {
      this.data.timestamp = new Date(timestamp).toISOString();
    } else if (typeof timestamp === 'number') {
      this.data.timestamp = new Date(timestamp).toISOString();
    }
    return this;
  }

  setColor(color: ColorResolvable): EmbedBuilder {
    this.data.color = resolveColor(color);
    return this;
  }

  setFooter(text: string, iconURL?: string): EmbedBuilder {
    if (text.length > EMBED_LIMITS.FOOTER_TEXT) {
      throw new Error(`Embed footer text cannot exceed ${EMBED_LIMITS.FOOTER_TEXT} characters`);
    }
    
    const footer: EmbedFooter = { text };
    
    if (iconURL) {
      if (!isValidURL(iconURL)) {
        throw new Error('Invalid footer icon URL provided');
      }
      footer.icon_url = iconURL;
    }
    
    this.data.footer = footer;
    return this;
  }

  setImage(url: string): EmbedBuilder {
    if (!isValidURL(url)) {
      throw new Error('Invalid image URL provided');
    }
    this.data.image = { url };
    return this;
  }

  setThumbnail(url: string): EmbedBuilder {
    if (!isValidURL(url)) {
      throw new Error('Invalid thumbnail URL provided');
    }
    this.data.thumbnail = { url };
    return this;
  }

  setAuthor(name: string, iconURL?: string, url?: string): EmbedBuilder {
    if (name.length > EMBED_LIMITS.AUTHOR_NAME) {
      throw new Error(`Embed author name cannot exceed ${EMBED_LIMITS.AUTHOR_NAME} characters`);
    }
    
    const author: EmbedAuthor = { name };
    
    if (iconURL) {
      if (!isValidURL(iconURL)) {
        throw new Error('Invalid author icon URL provided');
      }
      author.icon_url = iconURL;
    }
    
    if (url) {
      if (!isValidURL(url)) {
        throw new Error('Invalid author URL provided');
      }
      author.url = url;
    }
    
    this.data.author = author;
    return this;
  }

  addField(name: string, value: string, inline: boolean = false): EmbedBuilder {
    if (!this.data.fields) {
      this.data.fields = [];
    }
    
    if (this.data.fields.length >= EMBED_LIMITS.FIELDS) {
      throw new Error(`Embed cannot have more than ${EMBED_LIMITS.FIELDS} fields`);
    }
    
    if (name.length > EMBED_LIMITS.FIELD_NAME) {
      throw new Error(`Embed field name cannot exceed ${EMBED_LIMITS.FIELD_NAME} characters`);
    }
    
    if (value.length > EMBED_LIMITS.FIELD_VALUE) {
      throw new Error(`Embed field value cannot exceed ${EMBED_LIMITS.FIELD_VALUE} characters`);
    }
    
    this.data.fields.push({ name, value, inline });
    return this;
  }

  addFields(...fields: EmbedField[]): EmbedBuilder {
    for (const field of fields) {
      this.addField(field.name, field.value, field.inline);
    }
    return this;
  }

  setFields(...fields: EmbedField[]): EmbedBuilder {
    this.data.fields = [];
    return this.addFields(...fields);
  }

  spliceFields(index: number, deleteCount: number, ...fields: EmbedField[]): EmbedBuilder {
    if (!this.data.fields) {
      this.data.fields = [];
    }
    
    this.data.fields.splice(index, deleteCount, ...fields);
    return this;
  }

  clearFields(): EmbedBuilder {
    this.data.fields = [];
    return this;
  }

  get length(): number {
    let total = 0;
    
    if (this.data.title) total += this.data.title.length;
    if (this.data.description) total += this.data.description.length;
    if (this.data.footer?.text) total += this.data.footer.text.length;
    if (this.data.author?.name) total += this.data.author.name.length;
    if (this.data.fields) {
      total += this.data.fields.reduce((acc, field) => acc + field.name.length + field.value.length, 0);
    }
    
    return total;
  }

  isValid(): { valid: boolean; errors: string[] } {
    const errors = validateEmbedData(this.data);
    return {
      valid: errors.length === 0,
      errors
    };
  }

  toJSON(): EmbedData {
    return { ...this.data };
  }

  build(): EmbedData {
    const validation = this.isValid();
    if (!validation.valid) {
      throw new Error(`Invalid embed data: ${validation.errors.join(', ')}`);
    }
    
    return this.toJSON();
  }

  clone(): EmbedBuilder {
    return new EmbedBuilder(this.toJSON());
  }

  reset(): EmbedBuilder {
    this.data = {};
    return this;
  }

  static from(data: EmbedData): EmbedBuilder {
    return new EmbedBuilder(data);
  }

  static createBasic(title: string, description?: string, color?: ColorResolvable): EmbedBuilder {
    const embed = new EmbedBuilder()
      .setTitle(title)
      .setTimestamp();
    
    if (description) {
      embed.setDescription(description);
    }
    
    if (color) {
      embed.setColor(color);
    }
    
    return embed;
  }

  static createError(message: string): EmbedBuilder {
    return new EmbedBuilder()
      .setTitle('❌ Error')
      .setDescription(message)
      .setColor('RED')
      .setTimestamp();
  }

  static createSuccess(message: string): EmbedBuilder {
    return new EmbedBuilder()
      .setTitle('✅ Success')
      .setDescription(message)
      .setColor('GREEN')
      .setTimestamp();
  }

  static createWarning(message: string): EmbedBuilder {
    return new EmbedBuilder()
      .setTitle('⚠️ Warning')
      .setDescription(message)
      .setColor('YELLOW')
      .setTimestamp();
  }

  static createInfo(message: string): EmbedBuilder {
    return new EmbedBuilder()
      .setTitle('ℹ️ Information')
      .setDescription(message)
      .setColor('BLUE')
      .setTimestamp();
  }
}