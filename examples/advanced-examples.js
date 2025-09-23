/**
 * Advanced Usage Examples for Discord Webhook Manager
 * 
 * This file demonstrates more complex use cases including file uploads,
 * message management, and error handling patterns.
 */

import { WebhookClient, EmbedBuilder, Colors } from 'discord-webhook-manager';
import fs from 'fs';
import path from 'path';

// Initialize the webhook client
const webhook = new WebhookClient('YOUR_WEBHOOK_URL');

// Example 1: Send file with embed
async function sendFileWithEmbed() {
  try {
    // Create a sample text file
    const fileContent = `Discord Webhook Manager Test File
Generated at: ${new Date().toISOString()}

This is a test file sent via Discord webhook.
The library supports multiple file formats including:
- Text files (.txt, .md, .json)
- Images (.png, .jpg, .gif, .webp)
- Documents (.pdf)
- Archives (.zip, .rar)
`;

    const embed = new EmbedBuilder()
      .setTitle('📁 File Upload Example')
      .setDescription('A test file has been uploaded along with this embed')
      .setColor(Colors.BLUE)
      .addField('File Name', 'test-file.txt', true)
      .addField('File Size', `${fileContent.length} bytes`, true)
      .addField('Upload Time', new Date().toLocaleString(), true)
      .setTimestamp();

    const result = await webhook.sendFile({
      name: 'test-file.txt',
      data: fileContent,
      contentType: 'text/plain'
    }, 'Check out this uploaded file!', embed);

    console.log('File sent with embed:', result.message?.id);
  } catch (error) {
    console.error('Failed to send file with embed:', error.message);
  }
}

// Example 2: Send multiple files
async function sendMultipleFiles() {
  try {
    const files = [
      {
        name: 'config.json',
        data: JSON.stringify({
          server: 'production',
          version: '1.0.0',
          features: ['webhooks', 'embeds', 'files']
        }, null, 2),
        contentType: 'application/json'
      },
      {
        name: 'readme.md',
        data: `# Project Documentation

This is an automatically generated README file.

## Features
- Discord webhook integration
- File upload support
- Embed creation
- Error handling

Generated at: ${new Date().toISOString()}
`,
        contentType: 'text/markdown'
      }
    ];

    const embed = new EmbedBuilder()
      .setTitle('📦 Multiple Files Upload')
      .setDescription('Multiple project files have been uploaded')
      .setColor(Colors.GREEN)
      .addField('Files Count', files.length.toString(), true)
      .addField('Total Size', `${files.reduce((acc, f) => acc + f.data.length, 0)} bytes`, true)
      .setTimestamp();

    const result = await webhook.sendFiles(files, 'Project files uploaded successfully!', embed);
    console.log('Multiple files sent:', result.message?.id);
  } catch (error) {
    console.error('Failed to send multiple files:', error.message);
  }
}

// Example 3: Message management (edit and delete)
async function messageManagement() {
  try {
    // Send initial message
    const embed = new EmbedBuilder()
      .setTitle('⏳ Processing Request')
      .setDescription('Your request is being processed...')
      .setColor(Colors.YELLOW)
      .setTimestamp();

    const result = await webhook.sendEmbed(embed);
    const messageId = result.message?.id;

    if (messageId) {
      console.log('Initial message sent:', messageId);

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Update the message
      const updatedEmbed = new EmbedBuilder()
        .setTitle('✅ Request Completed')
        .setDescription('Your request has been processed successfully!')
        .setColor(Colors.GREEN)
        .addField('Processing Time', '3 seconds', true)
        .addField('Status', 'Completed', true)
        .setTimestamp();

      await webhook.editMessage(messageId, {
        embeds: [updatedEmbed.build()]
      });

      console.log('Message updated successfully');

      // Optionally delete the message after some time
      // setTimeout(async () => {
      //   await webhook.deleteMessage(messageId);
      //   console.log('Message deleted');
      // }, 10000);
    }
  } catch (error) {
    console.error('Failed message management:', error.message);
  }
}

// Example 4: Rich embed with all features
async function createRichEmbed() {
  try {
    const embed = new EmbedBuilder()
      .setTitle('🌟 Discord Webhook Manager Showcase')
      .setDescription('This embed demonstrates all available features of our library')
      .setURL('https://github.com/yourusername/discord-webhook-manager')
      .setColor(Colors.BLURPLE)
      .setAuthor(
        'Webhook Bot',
        'https://cdn.discordapp.com/embed/avatars/0.png',
        'https://github.com/yourusername/discord-webhook-manager'
      )
      .setThumbnail('https://cdn.discordapp.com/embed/avatars/1.png')
      .addFields(
        { name: '📊 Statistics', value: 'Active users: 1,337\nMessages sent: 42,000', inline: true },
        { name: '🚀 Performance', value: 'Uptime: 99.9%\nLatency: 45ms', inline: true },
        { name: '🔧 Features', value: 'TypeScript ✅\nFile Upload ✅\nError Handling ✅', inline: true }
      )
      .addField('📝 Description', 'A comprehensive Discord webhook manager for Node.js applications', false)
      .setImage('https://via.placeholder.com/400x200/5865f2/ffffff?text=Discord+Webhook+Manager')
      .setFooter('Created with ❤️ by Discord Webhook Manager', 'https://cdn.discordapp.com/embed/avatars/2.png')
      .setTimestamp();

    const result = await webhook.sendEmbed(embed);
    console.log('Rich embed sent:', result.message?.id);
  } catch (error) {
    console.error('Failed to send rich embed:', error.message);
  }
}

// Example 5: Pre-built embed templates
async function useEmbedTemplates() {
  try {
    // Success embed
    const successEmbed = EmbedBuilder.createSuccess('Operation completed successfully! ✨');
    await webhook.sendEmbed(successEmbed);

    // Wait a bit between messages
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Error embed
    const errorEmbed = EmbedBuilder.createError('Something went wrong! Please try again.');
    await webhook.sendEmbed(errorEmbed);

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Warning embed
    const warningEmbed = EmbedBuilder.createWarning('This action cannot be undone!');
    await webhook.sendEmbed(warningEmbed);

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Info embed
    const infoEmbed = EmbedBuilder.createInfo('The system will be updated at midnight.');
    await webhook.sendEmbed(infoEmbed);

    console.log('All template embeds sent successfully');
  } catch (error) {
    console.error('Failed to send template embeds:', error.message);
  }
}

// Example 6: Webhook information management
async function manageWebhookInfo() {
  try {
    console.log('Getting current webhook information...');
    const currentInfo = await webhook.getInfo();
    
    if (currentInfo) {
      console.log('Current webhook name:', currentInfo.name);
      console.log('Channel ID:', currentInfo.channel_id);
      console.log('Guild ID:', currentInfo.guild_id);

      // Update webhook name
      console.log('Updating webhook name...');
      const updatedInfo = await webhook.updateInfo({
        name: 'Discord Webhook Manager Bot'
      });

      if (updatedInfo) {
        console.log('Webhook name updated to:', updatedInfo.name);
      }
    }
  } catch (error) {
    console.error('Failed to manage webhook info:', error.message);
  }
}

// Example 7: Batch operations with rate limiting awareness
async function batchOperations() {
  try {
    const messages = [
      'First message in batch',
      'Second message in batch',
      'Third message in batch',
      'Fourth message in batch',
      'Fifth message in batch'
    ];

    console.log('Sending batch messages with delay...');

    for (let i = 0; i < messages.length; i++) {
      const embed = new EmbedBuilder()
        .setTitle(`Batch Message ${i + 1}`)
        .setDescription(messages[i])
        .setColor(Colors.BLUE)
        .addField('Batch Info', `${i + 1} of ${messages.length}`, true)
        .addField('Timestamp', new Date().toLocaleString(), true)
        .setTimestamp();

      const result = await webhook.sendEmbed(embed);
      console.log(`Message ${i + 1} sent:`, result.message?.id);

      // Add delay to avoid rate limiting (Discord allows 5 requests per 2 seconds per webhook)
      if (i < messages.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    console.log('All batch messages sent successfully');
  } catch (error) {
    console.error('Failed to send batch messages:', error.message);
  }
}

// Example 8: Complex payload with all features
async function sendComplexMessage() {
  try {
    const embed1 = new EmbedBuilder()
      .setTitle('System Status')
      .setColor(Colors.GREEN)
      .addField('CPU', '45%', true)
      .addField('Memory', '67%', true)
      .addField('Disk', '23%', true);

    const embed2 = new EmbedBuilder()
      .setTitle('Recent Activities')
      .setColor(Colors.BLUE)
      .addField('New Users', '12', true)
      .addField('Messages', '1,234', true)
      .addField('Files Uploaded', '56', true);

    const result = await webhook.sendMessage({
      content: '📊 **System Report** - All systems operational!',
      username: 'System Monitor',
      avatar_url: 'https://cdn.discordapp.com/embed/avatars/3.png',
      embeds: [embed1.build(), embed2.build()],
      tts: false
    });

    console.log('Complex message sent:', result.message?.id);
  } catch (error) {
    console.error('Failed to send complex message:', error.message);
  }
}

// Run examples function
async function runAdvancedExamples() {
  console.log('Running advanced Discord Webhook Manager examples...\n');
  
  try {
    // Uncomment the examples you want to test
    // await sendFileWithEmbed();
    // await sendMultipleFiles();
    // await messageManagement();
    // await createRichEmbed();
    // await useEmbedTemplates();
    // await manageWebhookInfo();
    // await batchOperations();
    // await sendComplexMessage();
    
    console.log('\nAll advanced examples completed!');
  } catch (error) {
    console.error('Error running advanced examples:', error.message);
  }
}

// Utility function to create a test image file (Base64 encoded 1x1 PNG)
function createTestImage() {
  // This is a 1x1 transparent PNG in base64
  const base64PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  return {
    name: 'test-image.png',
    data: Buffer.from(base64PNG, 'base64'),
    contentType: 'image/png'
  };
}

// Example 9: Send image file
async function sendImageFile() {
  try {
    const imageFile = createTestImage();
    
    const embed = new EmbedBuilder()
      .setTitle('🖼️ Image Upload Example')
      .setDescription('A test image has been uploaded')
      .setColor(Colors.PURPLE)
      .setTimestamp();

    const result = await webhook.sendFile(imageFile, 'Here is a test image!', embed);
    console.log('Image file sent:', result.message?.id);
  } catch (error) {
    console.error('Failed to send image file:', error.message);
  }
}

// Uncomment to run examples
// runAdvancedExamples().catch(console.error);

export {
  sendFileWithEmbed,
  sendMultipleFiles,
  messageManagement,
  createRichEmbed,
  useEmbedTemplates,
  manageWebhookInfo,
  batchOperations,
  sendComplexMessage,
  sendImageFile,
  createTestImage
};