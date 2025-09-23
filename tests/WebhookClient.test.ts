import { describe, test, expect, beforeEach, vi } from 'vitest';
import { WebhookClient } from '../src/client/WebhookClient';
import { EmbedBuilder } from '../src/builders/EmbedBuilder';

// Mock undici
vi.mock('undici', () => ({
  request: vi.fn()
}));

// Mock form-data
vi.mock('form-data', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      append: vi.fn(),
      getHeaders: vi.fn().mockReturnValue({ 'content-type': 'multipart/form-data' })
    }))
  };
});

const mockRequest = vi.mocked((await import('undici')).request);

describe('WebhookClient', () => {
  const validWebhookURL = 'https://discord.com/api/webhooks/123456789/abcdefghijklmnop';
  let webhook: WebhookClient;

  beforeEach(() => {
    vi.clearAllMocks();
    webhook = new WebhookClient(validWebhookURL);
  });

  describe('Constructor', () => {
    test('should create webhook client with valid URL', () => {
      expect(webhook.id).toBe('123456789');
      expect(webhook.token).toBe('abcdefghijklmnop');
      expect(webhook.url).toBe(validWebhookURL);
    });

    test('should throw error for invalid URL', () => {
      expect(() => new WebhookClient('invalid-url')).toThrow('Invalid webhook URL provided');
    });

    test('should throw error for non-Discord URL', () => {
      expect(() => new WebhookClient('https://example.com/webhooks/123/abc')).toThrow('Invalid webhook URL provided');
    });

    test('should accept options', () => {
      const options = {
        userAgent: 'Custom Agent',
        timeout: 5000,
        throwErrors: false
      };
      
      const customWebhook = new WebhookClient(validWebhookURL, options);
      expect(customWebhook).toBeDefined();
    });
  });

  describe('HTTP Requests', () => {
    test('should make successful request', async () => {
      const mockResponse = {
        statusCode: 200,
        body: {
          text: vi.fn().mockResolvedValue('{"id": "123", "content": "test"}')
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const result = await webhook.send('Test message');
      
      expect(result.success).toBe(true);
      expect(result.message).toEqual({ id: '123', content: 'test' });
    });

    test('should handle error responses', async () => {
      const mockResponse = {
        statusCode: 400,
        body: {
          text: vi.fn().mockResolvedValue('{"message": "Bad Request"}')
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      await expect(webhook.send('Test')).rejects.toThrow('Discord API Error: Bad Request (400)');
    });

    test('should handle network errors', async () => {
      mockRequest.mockRejectedValue(new Error('Network error'));

      await expect(webhook.send('Test')).rejects.toThrow('Network error');
    });

    test('should not throw errors when throwErrors is false', async () => {
      const webhook = new WebhookClient(validWebhookURL, { throwErrors: false });
      
      const mockResponse = {
        statusCode: 400,
        body: {
          text: vi.fn().mockResolvedValue('{"message": "Bad Request"}')
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const result = await webhook.send('Test');
      
      expect(result.success).toBe(false);
      expect(result.error?.code).toBe(400);
      expect(result.error?.message).toBe('Bad Request');
    });
  });

  describe('send method', () => {
    test('should send simple message', async () => {
      const mockResponse = {
        statusCode: 200,
        body: {
          text: vi.fn().mockResolvedValue('{"id": "123", "content": "Hello"}')
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const result = await webhook.send('Hello');
      
      expect(result.success).toBe(true);
      expect(mockRequest).toHaveBeenCalledWith(
        expect.stringContaining('/webhooks/123456789/abcdefghijklmnop'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ content: 'Hello' })
        })
      );
    });

    test('should reject message too long', async () => {
      const longMessage = 'a'.repeat(2001);
      
      await expect(webhook.send(longMessage)).rejects.toThrow('Message validation failed');
    });

    test('should handle validation errors with throwErrors: false', async () => {
      const webhook = new WebhookClient(validWebhookURL, { throwErrors: false });
      const longMessage = 'a'.repeat(2001);
      
      const result = await webhook.send(longMessage);
      
      expect(result.success).toBe(false);
      expect(result.error?.message).toContain('Message content cannot exceed 2000 characters');
    });
  });

  describe('sendEmbed method', () => {
    test('should send embed', async () => {
      const mockResponse = {
        statusCode: 200,
        body: {
          text: vi.fn().mockResolvedValue('{"id": "123"}')
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const embed = new EmbedBuilder()
        .setTitle('Test Embed')
        .setDescription('Test Description');

      const result = await webhook.sendEmbed(embed);
      
      expect(result.success).toBe(true);
      expect(mockRequest).toHaveBeenCalledWith(
        expect.stringContaining('/webhooks/123456789/abcdefghijklmnop'),
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('"embeds"')
        })
      );
    });

    test('should accept embed data object', async () => {
      const mockResponse = {
        statusCode: 200,
        body: {
          text: vi.fn().mockResolvedValue('{"id": "123"}')
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const embedData = {
        title: 'Test Embed',
        description: 'Test Description'
      };

      const result = await webhook.sendEmbed(embedData);
      
      expect(result.success).toBe(true);
    });

    test('should reject invalid embed', async () => {
      const invalidEmbedData = { title: 'a'.repeat(257) }; // Too long

      await expect(webhook.sendEmbed(invalidEmbedData)).rejects.toThrow('Embed validation failed');
    });
  });

  describe('sendEmbeds method', () => {
    test('should send multiple embeds', async () => {
      const mockResponse = {
        statusCode: 200,
        body: {
          text: vi.fn().mockResolvedValue('{"id": "123"}')
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const embeds = [
        new EmbedBuilder().setTitle('Embed 1'),
        new EmbedBuilder().setTitle('Embed 2')
      ];

      const result = await webhook.sendEmbeds(embeds);
      
      expect(result.success).toBe(true);
    });

    test('should reject too many embeds', async () => {
      const embeds = Array(11).fill(0).map((_, i) => 
        new EmbedBuilder().setTitle(`Embed ${i + 1}`)
      );

      await expect(webhook.sendEmbeds(embeds)).rejects.toThrow('Cannot send more than 10 embeds');
    });
  });

  describe('getInfo method', () => {
    test('should get webhook info', async () => {
      const webhookInfo = {
        id: '123456789',
        name: 'Test Webhook',
        avatar: null,
        channel_id: '987654321',
        guild_id: '111222333',
        application_id: null,
        type: 1
      };

      const mockResponse = {
        statusCode: 200,
        body: {
          text: vi.fn().mockResolvedValue(JSON.stringify(webhookInfo))
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const result = await webhook.getInfo();
      
      expect(result).toEqual(webhookInfo);
      expect(mockRequest).toHaveBeenCalledWith(
        expect.stringContaining('/webhooks/123456789/abcdefghijklmnop'),
        expect.objectContaining({
          method: 'GET'
        })
      );
    });

    test('should return null on error', async () => {
      const mockResponse = {
        statusCode: 404,
        body: {
          text: vi.fn().mockResolvedValue('{"message": "Unknown Webhook"}')
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const webhook = new WebhookClient(validWebhookURL, { throwErrors: false });
      const result = await webhook.getInfo();
      
      expect(result).toBeNull();
    });
  });

  describe('updateInfo method', () => {
    test('should update webhook info', async () => {
      const updateData = {
        name: 'New Webhook Name',
        avatar: 'base64_avatar_data'
      };

      const updatedInfo = {
        id: '123456789',
        name: 'New Webhook Name',
        avatar: 'avatar_hash',
        channel_id: '987654321',
        guild_id: '111222333',
        application_id: null,
        type: 1
      };

      const mockResponse = {
        statusCode: 200,
        body: {
          text: vi.fn().mockResolvedValue(JSON.stringify(updatedInfo))
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const result = await webhook.updateInfo(updateData);
      
      expect(result).toEqual(updatedInfo);
      expect(mockRequest).toHaveBeenCalledWith(
        expect.stringContaining('/webhooks/123456789/abcdefghijklmnop'),
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify(updateData)
        })
      );
    });
  });

  describe('delete method', () => {
    test('should delete webhook', async () => {
      const mockResponse = {
        statusCode: 204,
        body: {
          text: vi.fn().mockResolvedValue('')
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const result = await webhook.delete();
      
      expect(result).toBe(true);
      expect(mockRequest).toHaveBeenCalledWith(
        expect.stringContaining('/webhooks/123456789/abcdefghijklmnop'),
        expect.objectContaining({
          method: 'DELETE'
        })
      );
    });
  });

  describe('editMessage method', () => {
    test('should edit message', async () => {
      const messageId = '987654321';
      const editPayload = {
        content: 'Updated message content'
      };

      const updatedMessage = {
        id: messageId,
        content: 'Updated message content',
        channel_id: '123456789',
        author: {
          id: '111222333',
          username: 'webhook',
          discriminator: '0000',
          avatar: null,
          bot: true
        },
        attachments: [],
        embeds: [],
        mentions: [],
        mention_roles: [],
        pinned: false,
        mention_everyone: false,
        tts: false,
        timestamp: '2023-01-01T00:00:00.000Z',
        edited_timestamp: '2023-01-01T00:01:00.000Z',
        type: 0
      };

      const mockResponse = {
        statusCode: 200,
        body: {
          text: vi.fn().mockResolvedValue(JSON.stringify(updatedMessage))
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const result = await webhook.editMessage(messageId, editPayload);
      
      expect(result).toEqual(updatedMessage);
      expect(mockRequest).toHaveBeenCalledWith(
        expect.stringContaining(`/webhooks/123456789/abcdefghijklmnop/messages/${messageId}`),
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify(editPayload)
        })
      );
    });
  });

  describe('deleteMessage method', () => {
    test('should delete message', async () => {
      const messageId = '987654321';

      const mockResponse = {
        statusCode: 204,
        body: {
          text: vi.fn().mockResolvedValue('')
        }
      };
      mockRequest.mockResolvedValue(mockResponse as any);

      const result = await webhook.deleteMessage(messageId);
      
      expect(result).toBe(true);
      expect(mockRequest).toHaveBeenCalledWith(
        expect.stringContaining(`/webhooks/123456789/abcdefghijklmnop/messages/${messageId}`),
        expect.objectContaining({
          method: 'DELETE'
        })
      );
    });
  });
});