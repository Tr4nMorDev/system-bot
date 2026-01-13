# Auto-Poster Bot (Discord & Reddit)

Auto-posting script for Discord and Reddit using Node.js.

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to "Bot" section and create a bot
4. Copy the bot token
5. In "OAuth2" → "URL Generator", select:
   - Scopes: `bot`
   - Permissions: `Send Messages`, `Read Messages/View Channels`
6. Use the generated URL to invite bot to your server

### 3. Get Discord Channel ID

1. Enable Developer Mode in Discord (Settings → Advanced → Developer Mode)
2. Right-click on the channel where bot will post
3. Copy Channel ID

### 4. Setup Reddit API

1. Go to [Reddit Apps](https://www.reddit.com/prefs/apps)
2. Create a new application (Personal Use Script)
3. Get: Client ID and Client Secret
4. Generate a Refresh Token using this guide: [Reddit OAuth](https://github.com/n8tb1t/snoowrap#setting-up-credentials)

Or use this quick method:
```bash
node -e "const Snoowrap = require('snoowrap'); 
const r = new Snoowrap({ 
  userAgent: 'MyBot/1.0 by USERNAME',
  clientId: 'YOUR_CLIENT_ID',
  clientSecret: 'YOUR_SECRET',
  username: 'YOUR_REDDIT_USERNAME',
  password: 'YOUR_REDDIT_PASSWORD'
}); 
r.getMe().then(() => console.log(r.refreshToken));"
```

### 5. Configure Environment Variables

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Edit `.env` and fill in all credentials:
```
DISCORD_TOKEN=your_token
DISCORD_CHANNEL_ID=your_channel_id
REDDIT_CLIENT_ID=your_id
REDDIT_CLIENT_SECRET=your_secret
REDDIT_USER_AGENT=MyBot/1.0 by YourUsername
REDDIT_REFRESH_TOKEN=your_refresh_token
CRON_SCHEDULE=0 9 * * *
```

## Usage

### Start Bot
```bash
npm start
```

### Cron Schedule Format

```
minute | hour | day | month | weekday
   0   |  9   | *   |  *    |   *      → Every day at 9:00 AM
   0   |  9   | *   |  *    |   0      → Every Sunday at 9:00 AM
  */30 |  *   | *   |  *    |   *      → Every 30 minutes
   0   | */2  | *   |  *    |   *      → Every 2 hours
   0   |  12  | 15  |  *    |   *      → 15th of every month at noon
```

## Customization

Edit `index.js` to modify post content, schedule, or add multiple posts:

```javascript
const postConfigs = [
  {
    cronSchedule: '0 9 * * *', // 9 AM daily
    config: {
      discord: {
        title: 'Daily Update',
        content: 'Your message here',
      },
      reddit: [
        {
          subreddit: 'test',
          title: 'Post Title',
          content: 'Post content',
          isLink: false, // Set true for link posts
        },
      ],
    },
  },
];
```

## Functions

### `postToDiscord(content, title)`
Post message to Discord channel

### `postToReddit(subreddit, title, content, isLink)`
Post to Reddit subreddit (text or link post)

### `schedulePost(cronSchedule, postConfig)`
Schedule automatic posts using cron expressions

### `manualPost()`
Test posting immediately (uncomment at bottom of script)

## Troubleshooting

- **Discord token invalid**: Check bot token in Developer Portal
- **Discord channel not found**: Verify Channel ID is correct
- **Reddit auth failed**: Ensure refresh token is valid and credentials match
- **Posts not firing**: Check cron schedule format and bot is running

## License

ISC
