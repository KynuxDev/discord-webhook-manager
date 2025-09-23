import { describe, test, expect } from 'vitest';
import {
  resolveColor,
  isValidWebhookURL,
  parseWebhookURL,
  validateEmbedData,
  validateMessageContent,
  isValidURL,
  sanitizeFilename,
  getFileExtension,
  getContentType
} from '../src/utils/helpers';
import { Colors } from '../src/utils/constants';

describe('Helper Functions', () => {
  describe('resolveColor', () => {
    test('should resolve number colors', () => {
      expect(resolveColor(0xFF0000)).toBe(0xFF0000);
      expect(resolveColor(16711680)).toBe(16711680);
    });

    test('should resolve color names', () => {
      expect(resolveColor('RED')).toBe(Colors.RED);
      expect(resolveColor('BLUE')).toBe(Colors.BLUE);
      expect(resolveColor('green')).toBe(Colors.GREEN);
    });

    test('should resolve hex colors', () => {
      expect(resolveColor('#FF0000')).toBe(0xFF0000);
      expect(resolveColor('#00FF00')).toBe(0x00FF00);
      expect(resolveColor('#0000FF')).toBe(0x0000FF);
    });

    test('should resolve hex with 0x prefix', () => {
      expect(resolveColor('0xFF0000')).toBe(0xFF0000);
      expect(resolveColor('0x00FF00')).toBe(0x00FF00);
    });

    test('should resolve RANDOM color', () => {
      const color = resolveColor('RANDOM');
      expect(typeof color).toBe('number');
      expect(color).toBeGreaterThanOrEqual(0);
      expect(color).toBeLessThanOrEqual(0xFFFFFF);
    });

    test('should resolve number strings', () => {
      expect(resolveColor('16711680')).toBe(16711680);
      expect(resolveColor('255')).toBe(255);
    });

    test('should fallback to DEFAULT for invalid colors', () => {
      expect(resolveColor('invalid-color')).toBe(Colors.DEFAULT);
      expect(resolveColor('###')).toBe(Colors.DEFAULT);
    });
  });

  describe('isValidWebhookURL', () => {
    test('should validate correct Discord webhook URLs', () => {
      expect(isValidWebhookURL('https://discord.com/api/webhooks/123456789/abcdef')).toBe(true);
      expect(isValidWebhookURL('https://discordapp.com/api/webhooks/123456789/abcdef')).toBe(true);
    });

    test('should reject invalid URLs', () => {
      expect(isValidWebhookURL('https://example.com/webhooks/123/abc')).toBe(false);
      expect(isValidWebhookURL('not-a-url')).toBe(false);
      expect(isValidWebhookURL('https://discord.com/api/users/123')).toBe(false);
    });
  });

  describe('parseWebhookURL', () => {
    test('should parse valid webhook URLs', () => {
      const result = parseWebhookURL('https://discord.com/api/webhooks/123456789/abcdefghijk');
      expect(result).toEqual({
        id: '123456789',
        token: 'abcdefghijk'
      });
    });

    test('should return null for invalid URLs', () => {
      expect(parseWebhookURL('https://example.com/invalid')).toBeNull();
      expect(parseWebhookURL('not-a-url')).toBeNull();
    });
  });

  describe('validateEmbedData', () => {
    test('should validate valid embed', () => {
      const embed = {
        title: 'Valid Title',
        description: 'Valid description',
        fields: [{ name: 'Field', value: 'Value', inline: false }]
      };
      expect(validateEmbedData(embed)).toEqual([]);
    });

    test('should detect title too long', () => {
      const embed = { title: 'a'.repeat(257) };
      const errors = validateEmbedData(embed);
      expect(errors).toContain('Embed title cannot exceed 256 characters');
    });

    test('should detect description too long', () => {
      const embed = { description: 'a'.repeat(4097) };
      const errors = validateEmbedData(embed);
      expect(errors).toContain('Embed description cannot exceed 4096 characters');
    });

    test('should detect too many fields', () => {
      const fields = Array(26).fill(0).map((_, i) => ({
        name: `Field ${i}`,
        value: `Value ${i}`,
        inline: false
      }));
      const embed = { fields };
      const errors = validateEmbedData(embed);
      expect(errors).toContain('Embed cannot have more than 25 fields');
    });

    test('should detect missing field name', () => {
      const embed = {
        fields: [{ name: '', value: 'Value', inline: false }]
      };
      const errors = validateEmbedData(embed);
      expect(errors).toContain('Field 1 must have a name');
    });

    test('should detect missing field value', () => {
      const embed = {
        fields: [{ name: 'Name', value: '', inline: false }]
      };
      const errors = validateEmbedData(embed);
      expect(errors).toContain('Field 1 must have a value');
    });

    test('should detect field name too long', () => {
      const embed = {
        fields: [{ name: 'a'.repeat(257), value: 'Value', inline: false }]
      };
      const errors = validateEmbedData(embed);
      expect(errors).toContain('Field 1 name cannot exceed 256 characters');
    });

    test('should detect field value too long', () => {
      const embed = {
        fields: [{ name: 'Name', value: 'a'.repeat(1025), inline: false }]
      };
      const errors = validateEmbedData(embed);
      expect(errors).toContain('Field 1 value cannot exceed 1024 characters');
    });

    test('should detect footer too long', () => {
      const embed = {
        footer: { text: 'a'.repeat(2049) }
      };
      const errors = validateEmbedData(embed);
      expect(errors).toContain('Embed footer text cannot exceed 2048 characters');
    });

    test('should detect author name too long', () => {
      const embed = {
        author: { name: 'a'.repeat(257) }
      };
      const errors = validateEmbedData(embed);
      expect(errors).toContain('Embed author name cannot exceed 256 characters');
    });

    test('should detect total character count too high', () => {
      const embed = {
        title: 'a'.repeat(1500),
        description: 'b'.repeat(1500),
        fields: [
          { name: 'c'.repeat(1000), value: 'd'.repeat(1000), inline: false },
          { name: 'e'.repeat(1000), value: 'f'.repeat(1001), inline: false }
        ]
      };
      const errors = validateEmbedData(embed);
      expect(errors).toContain('Total embed character count cannot exceed 6000 characters');
    });
  });

  describe('validateMessageContent', () => {
    test('should validate normal message', () => {
      expect(validateMessageContent('Hello world!')).toEqual([]);
    });

    test('should detect message too long', () => {
      const longMessage = 'a'.repeat(2001);
      const errors = validateMessageContent(longMessage);
      expect(errors).toContain('Message content cannot exceed 2000 characters');
    });
  });

  describe('isValidURL', () => {
    test('should validate correct URLs', () => {
      expect(isValidURL('https://example.com')).toBe(true);
      expect(isValidURL('http://test.org')).toBe(true);
      expect(isValidURL('https://sub.domain.com/path?query=1#hash')).toBe(true);
    });

    test('should reject invalid URLs', () => {
      expect(isValidURL('not-a-url')).toBe(false);
      expect(isValidURL('ftp://example.com')).toBe(true); // FTP is valid URL
      expect(isValidURL('')).toBe(false);
    });
  });

  describe('sanitizeFilename', () => {
    test('should sanitize forbidden characters', () => {
      expect(sanitizeFilename('test<file>.txt')).toBe('test_file_.txt');
      expect(sanitizeFilename('file:name|with*chars')).toBe('file_name_with_chars');
      expect(sanitizeFilename('normal-filename.txt')).toBe('normal-filename.txt');
    });

    test('should handle empty filename', () => {
      expect(sanitizeFilename('')).toBe('');
    });

    test('should replace all forbidden characters', () => {
      const forbidden = '<>:"/\\|?*';
      const sanitized = sanitizeFilename(forbidden);
      expect(sanitized).toBe('_________');
    });
  });

  describe('getFileExtension', () => {
    test('should extract file extensions', () => {
      expect(getFileExtension('file.txt')).toBe('txt');
      expect(getFileExtension('image.PNG')).toBe('png');
      expect(getFileExtension('document.pdf')).toBe('pdf');
      expect(getFileExtension('archive.tar.gz')).toBe('gz');
    });

    test('should handle files without extension', () => {
      expect(getFileExtension('filename')).toBe('');
      expect(getFileExtension('file.')).toBe('');
    });

    test('should handle empty filename', () => {
      expect(getFileExtension('')).toBe('');
    });
  });

  describe('getContentType', () => {
    test('should return correct MIME types for common files', () => {
      expect(getContentType('image.png')).toBe('image/png');
      expect(getContentType('photo.jpg')).toBe('image/jpeg');
      expect(getContentType('photo.jpeg')).toBe('image/jpeg');
      expect(getContentType('animation.gif')).toBe('image/gif');
      expect(getContentType('document.pdf')).toBe('application/pdf');
      expect(getContentType('text.txt')).toBe('text/plain');
      expect(getContentType('data.json')).toBe('application/json');
      expect(getContentType('script.js')).toBe('application/javascript');
      expect(getContentType('style.css')).toBe('text/css');
      expect(getContentType('page.html')).toBe('text/html');
    });

    test('should return default for unknown extensions', () => {
      expect(getContentType('file.unknown')).toBe('application/octet-stream');
      expect(getContentType('noextension')).toBe('application/octet-stream');
    });

    test('should be case insensitive', () => {
      expect(getContentType('IMAGE.PNG')).toBe('image/png');
      expect(getContentType('Photo.JPG')).toBe('image/jpeg');
    });
  });
});