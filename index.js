require('dotenv').config();
const { Client, GatewayIntentBits, ChannelType } = require('discord.js');
const Snoowrap = require('snoowrap');
const cron = require('node-cron');

// Initialize Discord client
const discordClient = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

// Initialize Reddit client
let redditClient;

try {
  redditClient = new Snoowrap({
    userAgent: process.env.REDDIT_USER_AGENT,
    clientId: process.env.REDDIT_CLIENT_ID,
    clientSecret: process.env.REDDIT_CLIENT_SECRET,
    refreshToken: process.env.REDDIT_REFRESH_TOKEN,
  });
} catch (error) {
  console.log('Reddit client not configured yet');
}

// Discord bot ready
discordClient.once('ready', () => {
  console.log(`✓ Discord bot logged in as ${discordClient.user.tag}`);
});

// Discord login
discordClient.login(process.env.DISCORD_TOKEN);

// Post to Discord
async function postToDiscord(content, title = '') {
  try {
    if (!process.env.DISCORD_CHANNEL_ID) {
      console.log('Discord channel ID not configured');
      return false;
    }

    const channel = await discordClient.channels.fetch(process.env.DISCORD_CHANNEL_ID);

    if (!channel || channel.type !== ChannelType.GuildText) {
      console.error('Invalid Discord channel');
      return false;
    }

    const message = {
      content: content,
    };

    if (title) {
      message.content = `**${title}**\n\n${content}`;
    }

    await channel.send(message);
    console.log('✓ Posted to Discord:', title || content.substring(0, 50));
    return true;
  } catch (error) {
    console.error('Discord post error:', error.message);
    return false;
  }
}

// Post to Reddit
async function postToReddit(subreddit, title, content, isLink = false) {
  try {
    if (!redditClient) {
      console.log('Reddit client not configured');
      return false;
    }

    const sub = await redditClient.getSubreddit(subreddit);

    if (isLink) {
      await sub.submitLink({ title, url: content });
    } else {
      await sub.submitSelfpost({ title, text: content });
    }

    console.log('✓ Posted to Reddit r/' + subreddit + ':', title);
    return true;
  } catch (error) {
    console.error('Reddit post error:', error.message);
    return false;
  }
}

// Schedule and execute posts
function schedulePost(cronSchedule, postConfig) {
  cron.schedule(cronSchedule, async () => {
    console.log('\n📤 Executing scheduled post...');

    // Post to Discord
    if (postConfig.discord) {
      await postToDiscord(postConfig.discord.content, postConfig.discord.title);
    }

    // Post to Reddit
    if (postConfig.reddit) {
      for (const redditPost of Array.isArray(postConfig.reddit) ? postConfig.reddit : [postConfig.reddit]) {
        await postToReddit(redditPost.subreddit, redditPost.title, redditPost.content, redditPost.isLink || false);
      }
    }
  });

  console.log(`✓ Scheduled post with cron: "${cronSchedule}"`);
}

// Example usage with cron expression
// Format: "minute hour day month weekday"
// Examples:
// "0 9 * * *" - Every day at 9:00 AM
// "0 9 * * 0" - Every Sunday at 9:00 AM
// "*/30 * * * *" - Every 30 minutes
// "0 */2 * * *" - Every 2 hours

const postConfigs = [
  {
    cronSchedule: process.env.CRON_SCHEDULE || '0 9 * * *', // 9 AM daily
    config: {
      discord: {
        title: 'Daily Update',
        content: '🌟 Hello Discord! This is your daily automated post.',
      },
      reddit: [
        {
          subreddit: 'test', // Change to your subreddit
          title: 'Daily Update - ' + new Date().toLocaleDateString(),
          content: 'This is your daily automated post on Reddit!',
          isLink: false,
        },
      ],
    },
  },
];

// Load posts from config
postConfigs.forEach(({ cronSchedule, config }) => {
  schedulePost(cronSchedule, config);
});

// Manual posting function (for testing)
async function manualPost() {
  console.log('\n📤 Sending test posts...\n');

  // Test Discord
  await postToDiscord('🤖 Test post from auto-poster bot!', 'Test Message');

  // Test Reddit
  await postToReddit('test', 'Test Post from Bot', '🤖 This is a test post from the auto-poster bot!', false);
}

// Uncomment to test immediately
// manualPost().catch(console.error);

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\nShutting down...');
  discordClient.destroy();
  process.exit(0);
});

console.log('🤖 Auto-poster bot started!');
console.log('Posts scheduled. Bot is running...\n');
