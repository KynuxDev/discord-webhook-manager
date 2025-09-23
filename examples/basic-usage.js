/**
 * Basic Usage Examples for Discord Webhook Manager
 * 
 * This file shows the most common use cases for the webhook client.
 * Replace YOUR_WEBHOOK_URL with your actual Discord webhook URL.
 */

import { WebhookClient, EmbedBuilder } from 'discord-webhook-manager';

// Initialize the webhook client
const webhook = new WebhookClient('YOUR_WEBHOOK_URL');

// Example 1: Send a simple text message
async function sendSimpleMessage() {
  try {
    const result = await webhook.send('Hello from Discord Webhook Manager! 🚀');
    console.log('Message sent successfully:', result.message?.id);
  } catch (error) {
    console.error('Failed to send message:', error.message);
  }
}

// Example 2: Send a basic embed
async function sendBasicEmbed() {
  try {
    const embed = new EmbedBuilder()
      .setTitle('Welcome to Discord Webhook Manager')
      .setDescription('This is a test embed created with our library')
      .setColor('BLUE')
      .setTimestamp();

    const result = await webhook.sendEmbed(embed);
    console.log('Embed sent successfully:', result.message?.id);
  } catch (error) {
    console.error('Failed to send embed:', error.message);
  }
}

// Example 3: Send an embed with fields
async function sendEmbedWithFields() {
  try {
    const embed = new EmbedBuilder()
      .setTitle('Server Status Report')
      .setDescription('Current server statistics')
      .setColor('GREEN')
      .addField('CPU Usage', '45%', true)
      .addField('Memory Usage', '67%', true)
      .addField('Disk Usage', '23%', true)
      .addField('Uptime', '7 days, 3 hours', false)
      .setFooter('Last updated')
      .setTimestamp();

    const result = await webhook.sendEmbed(embed);
    console.log('Status report sent:', result.message?.id);
  } catch (error) {
    console.error('Failed to send status report:', error.message);
  }
}

// Example 4: Send multiple embeds
async function sendMultipleEmbeds() {
  try {
    const embed1 = new EmbedBuilder()
      .setTitle('First Embed')
      .setDescription('This is the first embed')
      .setColor('RED');

    const embed2 = new EmbedBuilder()
      .setTitle('Second Embed')
      .setDescription('This is the second embed')
      .setColor('GREEN');

    const result = await webhook.sendEmbeds([embed1, embed2]);
    console.log('Multiple embeds sent:', result.message?.id);
  } catch (error) {
    console.error('Failed to send multiple embeds:', error.message);
  }
}

// Example 5: Send with custom username and avatar
async function sendWithCustomization() {
  try {
    const embed = new EmbedBuilder()
      .setTitle('Custom Webhook Message')
      .setDescription('This message has custom username and avatar')
      .setColor('PURPLE');

    const result = await webhook.sendMessage({
      username: 'Custom Bot Name',
      avatar_url: 'https://cdn.discordapp.com/embed/avatars/0.png',
      embeds: [embed.build()]
    });

    console.log('Custom message sent:', result.message?.id);
  } catch (error) {
    console.error('Failed to send custom message:', error.message);
  }
}

// Example 6: Error handling with throwErrors: false
async function handleErrorsGracefully() {
  const safeWebhook = new WebhookClient('YOUR_WEBHOOK_URL', { 
    throwErrors: false 
  });

  const result = await safeWebhook.send('Test message');
  
  if (result.success) {
    console.log('Message sent successfully:', result.message?.id);
  } else {
    console.log('Failed to send message:');
    console.log('Error code:', result.error?.code);
    console.log('Error message:', result.error?.message);
  }
}

// Example 7: Get webhook information
async function getWebhookInfo() {
  try {
    const info = await webhook.getInfo();
    
    if (info) {
      console.log('Webhook Information:');
      console.log('Name:', info.name);
      console.log('Channel ID:', info.channel_id);
      console.log('Guild ID:', info.guild_id);
    }
  } catch (error) {
    console.error('Failed to get webhook info:', error.message);
  }
}

// Run examples (uncomment the ones you want to test)
async function runExamples() {
  console.log('Running Discord Webhook Manager examples...\n');
  
  // await sendSimpleMessage();
  // await sendBasicEmbed();
  // await sendEmbedWithFields();
  // await sendMultipleEmbeds();
  // await sendWithCustomization();
  // await handleErrorsGracefully();
  // await getWebhookInfo();
  
  console.log('\nAll examples completed!');
}

// Uncomment to run examples
// runExamples().catch(console.error);

export {
  sendSimpleMessage,
  sendBasicEmbed,
  sendEmbedWithFields,
  sendMultipleEmbeds,
  sendWithCustomization,
  handleErrorsGracefully,
  getWebhookInfo
};