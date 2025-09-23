import { describe, test, expect, beforeEach } from 'vitest';
import { EmbedBuilder } from '../src/builders/EmbedBuilder';
import { Colors } from '../src/utils/constants';
import { validateEmbedData } from '../src/utils/helpers';

describe('EmbedBuilder', () => {
  let embed: EmbedBuilder;

  beforeEach(() => {
    embed = new EmbedBuilder();
  });

  describe('Basic Methods', () => {
    test('should create empty embed', () => {
      const data = embed.toJSON();
      expect(data).toEqual({});
    });

    test('should set title', () => {
      embed.setTitle('Test Title');
      expect(embed.toJSON().title).toBe('Test Title');
    });

    test('should set description', () => {
      embed.setDescription('Test Description');
      expect(embed.toJSON().description).toBe('Test Description');
    });

    test('should set URL', () => {
      embed.setURL('https://example.com');
      expect(embed.toJSON().url).toBe('https://example.com');
    });

    test('should throw error for invalid URL', () => {
      expect(() => embed.setURL('invalid-url')).toThrow('Invalid URL provided');
    });

    test('should set timestamp', () => {
      const date = new Date('2023-01-01T00:00:00.000Z');
      embed.setTimestamp(date);
      expect(embed.toJSON().timestamp).toBe('2023-01-01T00:00:00.000Z');
    });

    test('should set current timestamp when no parameter provided', () => {
      const before = new Date().getTime();
      embed.setTimestamp();
      const timestamp = new Date(embed.toJSON().timestamp!).getTime();
      const after = new Date().getTime();
      
      expect(timestamp).toBeGreaterThanOrEqual(before);
      expect(timestamp).toBeLessThanOrEqual(after);
    });
  });

  describe('Color Methods', () => {
    test('should set color by name', () => {
      embed.setColor('RED');
      expect(embed.toJSON().color).toBe(Colors.RED);
    });

    test('should set color by hex string', () => {
      embed.setColor('#FF0000');
      expect(embed.toJSON().color).toBe(0xFF0000);
    });

    test('should set color by number', () => {
      embed.setColor(0xFF0000);
      expect(embed.toJSON().color).toBe(0xFF0000);
    });

    test('should set random color', () => {
      embed.setColor('RANDOM');
      const color = embed.toJSON().color;
      expect(typeof color).toBe('number');
      expect(color).toBeGreaterThanOrEqual(0);
      expect(color).toBeLessThanOrEqual(0xFFFFFF);
    });
  });

  describe('Footer Methods', () => {
    test('should set footer', () => {
      embed.setFooter('Footer Text');
      expect(embed.toJSON().footer).toEqual({ text: 'Footer Text' });
    });

    test('should set footer with icon', () => {
      embed.setFooter('Footer Text', 'https://example.com/icon.png');
      expect(embed.toJSON().footer).toEqual({
        text: 'Footer Text',
        icon_url: 'https://example.com/icon.png'
      });
    });

    test('should throw error for invalid footer icon URL', () => {
      expect(() => embed.setFooter('Text', 'invalid-url')).toThrow('Invalid footer icon URL provided');
    });
  });

  describe('Image Methods', () => {
    test('should set image', () => {
      embed.setImage('https://example.com/image.png');
      expect(embed.toJSON().image).toEqual({ url: 'https://example.com/image.png' });
    });

    test('should throw error for invalid image URL', () => {
      expect(() => embed.setImage('invalid-url')).toThrow('Invalid image URL provided');
    });

    test('should set thumbnail', () => {
      embed.setThumbnail('https://example.com/thumb.png');
      expect(embed.toJSON().thumbnail).toEqual({ url: 'https://example.com/thumb.png' });
    });

    test('should throw error for invalid thumbnail URL', () => {
      expect(() => embed.setThumbnail('invalid-url')).toThrow('Invalid thumbnail URL provided');
    });
  });

  describe('Author Methods', () => {
    test('should set author name only', () => {
      embed.setAuthor('Author Name');
      expect(embed.toJSON().author).toEqual({ name: 'Author Name' });
    });

    test('should set author with icon and URL', () => {
      embed.setAuthor('Author Name', 'https://example.com/icon.png', 'https://example.com');
      expect(embed.toJSON().author).toEqual({
        name: 'Author Name',
        icon_url: 'https://example.com/icon.png',
        url: 'https://example.com'
      });
    });

    test('should throw error for invalid author icon URL', () => {
      expect(() => embed.setAuthor('Name', 'invalid-url')).toThrow('Invalid author icon URL provided');
    });

    test('should throw error for invalid author URL', () => {
      expect(() => embed.setAuthor('Name', undefined, 'invalid-url')).toThrow('Invalid author URL provided');
    });
  });

  describe('Field Methods', () => {
    test('should add field', () => {
      embed.addField('Field Name', 'Field Value');
      expect(embed.toJSON().fields).toEqual([
        { name: 'Field Name', value: 'Field Value', inline: false }
      ]);
    });

    test('should add inline field', () => {
      embed.addField('Field Name', 'Field Value', true);
      expect(embed.toJSON().fields).toEqual([
        { name: 'Field Name', value: 'Field Value', inline: true }
      ]);
    });

    test('should add multiple fields', () => {
      const fields = [
        { name: 'Field 1', value: 'Value 1', inline: true },
        { name: 'Field 2', value: 'Value 2', inline: false }
      ];
      embed.addFields(...fields);
      expect(embed.toJSON().fields).toEqual(fields);
    });

    test('should set fields (replace existing)', () => {
      embed.addField('Old Field', 'Old Value');
      embed.setFields({ name: 'New Field', value: 'New Value', inline: true });
      expect(embed.toJSON().fields).toEqual([
        { name: 'New Field', value: 'New Value', inline: true }
      ]);
    });

    test('should clear fields', () => {
      embed.addField('Field', 'Value');
      embed.clearFields();
      expect(embed.toJSON().fields).toEqual([]);
    });

    test('should splice fields', () => {
      embed.addFields(
        { name: 'Field 1', value: 'Value 1' },
        { name: 'Field 2', value: 'Value 2' },
        { name: 'Field 3', value: 'Value 3' }
      );
      
      embed.spliceFields(1, 1, { name: 'New Field', value: 'New Value', inline: false });
      
      expect(embed.toJSON().fields).toEqual([
        { name: 'Field 1', value: 'Value 1', inline: false },
        { name: 'New Field', value: 'New Value', inline: false },
        { name: 'Field 3', value: 'Value 3', inline: false }
      ]);
    });

    test('should throw error when exceeding field limit', () => {
      // Add 25 fields (the limit)
      for (let i = 0; i < 25; i++) {
        embed.addField(`Field ${i}`, `Value ${i}`);
      }
      
      // Adding 26th field should throw
      expect(() => embed.addField('Field 26', 'Value 26')).toThrow('Embed cannot have more than 25 fields');
    });
  });

  describe('Validation', () => {
    test('should validate empty embed', () => {
      const validation = embed.isValid();
      expect(validation.valid).toBe(true);
      expect(validation.errors).toEqual([]);
    });

    test('should detect title too long', () => {
      const embedData = { title: 'a'.repeat(257) };
      const errors = validateEmbedData(embedData);
      expect(errors).toContain('Embed title cannot exceed 256 characters');
    });

    test('should detect description too long', () => {
      const embedData = { description: 'a'.repeat(4097) };
      const errors = validateEmbedData(embedData);
      expect(errors).toContain('Embed description cannot exceed 4096 characters');
    });

    test('should calculate total length', () => {
      embed
        .setTitle('Title')
        .setDescription('Description')
        .addField('Field', 'Value')
        .setFooter('Footer')
        .setAuthor('Author');
      
      const expectedLength = 'Title'.length + 'Description'.length + 'Field'.length + 'Value'.length + 'Footer'.length + 'Author'.length;
      expect(embed.length).toBe(expectedLength);
    });
  });

  describe('Utility Methods', () => {
    test('should clone embed', () => {
      const original = embed
        .setTitle('Original')
        .setDescription('Description');
      
      const cloned = original.clone();
      cloned.setTitle('Cloned');
      
      expect(original.toJSON().title).toBe('Original');
      expect(cloned.toJSON().title).toBe('Cloned');
      expect(cloned.toJSON().description).toBe('Description');
    });

    test('should reset embed', () => {
      embed
        .setTitle('Title')
        .setDescription('Description')
        .addField('Field', 'Value');
      
      embed.reset();
      expect(embed.toJSON()).toEqual({});
    });

    test('should build valid embed', () => {
      embed.setTitle('Valid Title');
      const built = embed.build();
      expect(built.title).toBe('Valid Title');
    });

    test('should throw error when building invalid embed', () => {
      // Manually set invalid data to test validation
      (embed as any).data = { title: 'a'.repeat(257) };
      expect(() => embed.build()).toThrow('Invalid embed data');
    });
  });

  describe('Static Methods', () => {
    test('should create from existing data', () => {
      const data = { title: 'Existing Title', description: 'Existing Description' };
      const newEmbed = EmbedBuilder.from(data);
      expect(newEmbed.toJSON()).toEqual(data);
    });

    test('should create basic embed', () => {
      const basic = EmbedBuilder.createBasic('Basic Title', 'Basic Description', 'BLUE');
      const data = basic.toJSON();
      
      expect(data.title).toBe('Basic Title');
      expect(data.description).toBe('Basic Description');
      expect(data.color).toBe(Colors.BLUE);
      expect(data.timestamp).toBeDefined();
    });

    test('should create error embed', () => {
      const error = EmbedBuilder.createError('Something went wrong');
      const data = error.toJSON();
      
      expect(data.title).toBe('❌ Error');
      expect(data.description).toBe('Something went wrong');
      expect(data.color).toBe(Colors.RED);
      expect(data.timestamp).toBeDefined();
    });

    test('should create success embed', () => {
      const success = EmbedBuilder.createSuccess('Operation completed');
      const data = success.toJSON();
      
      expect(data.title).toBe('✅ Success');
      expect(data.description).toBe('Operation completed');
      expect(data.color).toBe(Colors.GREEN);
      expect(data.timestamp).toBeDefined();
    });

    test('should create warning embed', () => {
      const warning = EmbedBuilder.createWarning('Be careful');
      const data = warning.toJSON();
      
      expect(data.title).toBe('⚠️ Warning');
      expect(data.description).toBe('Be careful');
      expect(data.color).toBe(Colors.YELLOW);
      expect(data.timestamp).toBeDefined();
    });

    test('should create info embed', () => {
      const info = EmbedBuilder.createInfo('Just so you know');
      const data = info.toJSON();
      
      expect(data.title).toBe('ℹ️ Information');
      expect(data.description).toBe('Just so you know');
      expect(data.color).toBe(Colors.BLUE);
      expect(data.timestamp).toBeDefined();
    });
  });
});