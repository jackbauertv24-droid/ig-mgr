# ig-mgr

LLM-friendly Instagram CLI for reading posts, creating posts, and interacting with Instagram.

## Overview

`ig-mgr` is a command-line interface designed for LLM (Large Language Model) interaction with Instagram. It uses Playwright for browser automation and outputs all data in JSON format, making it easy for AI agents to parse and process.

## Features

- **Authentication**: Login with credentials or restore session from cookies
- **Read Operations**: Fetch feed, explore, user profiles, posts, comments, DMs
- **Write Operations**: Create posts, like/unlike, comment, send DMs, follow/unfollow
- **JSON Output**: All output is JSON-formatted for easy LLM consumption
- **Session Persistence**: Cookies saved to `~/.ig-mgr/session.json`
- **Rate Limiting**: Built-in random delays to reduce bot detection risk

## Installation

```bash
git clone https://github.com/YOUR_USERNAME/ig-mgr.git
cd ig-mgr
npm install
npx playwright install chromium
npm run build
```

## Usage

### Authentication

```bash
# Login with credentials
ig-mgr auth login --user <username> --pass <password>

# Login with cookies JSON
ig-mgr auth login --cookies '<json-cookies>'

# Check auth status
ig-mgr auth status

# Logout
ig-mgr auth logout
```

### Feed & Explore

```bash
# Get home feed posts
ig-mgr feed --limit 10

# Get explore page posts
ig-mgr explore --limit 10
```

### User Operations

```bash
# Get user profile
ig-mgr user <username>

# Get user's posts
ig-mgr user posts <username> --limit 20
```

### Post Operations

```bash
# Get post details
ig-mgr post show <url-or-shortcode>

# Get post comments
ig-mgr post comments <url> --limit 20

# Like a post
ig-mgr post like <url>

# Unlike a post
ig-mgr post unlike <url>

# Comment on a post
ig-mgr post comment <url> --text "Great post!"

# Create a new post
ig-mgr post create --media /path/to/image.jpg --caption "My caption"
```

### Direct Messages

```bash
# List DM conversations
ig-mgr dm list

# Read messages from a user
ig-mgr dm read <username> --limit 20

# Send a DM
ig-mgr dm send <username> --text "Hello!"
```

### Search & Follow

```bash
# Search users or hashtags
ig-mgr search <query> --type user
ig-mgr search <hashtag> --type hashtag

# Follow/unfollow
ig-mgr follow <username>
ig-mgr unfollow <username>

# List followers/following
ig-mgr followers <username> --limit 20
ig-mgr following <username> --limit 20
```

### Global Options

```bash
--headed    # Run in headed mode (visible browser)
--pretty    # Pretty-print JSON output
```

## Output Format

All commands output JSON to stdout. Example:

```json
{
  "id": "ABC123",
  "username": "example",
  "caption": "Post caption",
  "mediaUrl": "https://...",
  "likeCount": 42,
  "commentCount": 5,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "url": "https://instagram.com/p/ABC123"
}
```

Errors are also JSON:

```json
{
  "error": true,
  "message": "Not logged in"
}
```

## Architecture

```
ig-mgr/
├── src/
│   ├── index.ts              # CLI entry point
│   ├── cli/                  # Commander command definitions
│   │   ├── auth.ts
│   │   ├── feed.ts
│   │   ├── user.ts
│   │   ├── post.ts
│   │   ├── dm.ts
│   │   └── search.ts
│   ├── client/               # Playwright Instagram client
│   │   ├── index.ts          # Browser lifecycle, cookie mgmt
│   │   ├── auth.ts           # Login, session restore
│   │   ├── feed.ts           # Scrape feed/explore
│   │   ├── post.ts           # CRUD + like/comment
│   │   ├── user.ts           # Profile, follow ops
│   │   ├── dm.ts             # Direct messages
│   │   └── search.ts         # Search scraping
│   └── utils/
│       ├── config.ts         # ~/.ig-mgr/ persistence
│       ├── output.ts         # JSON formatter
│       └── types.ts          # TypeScript interfaces
├── package.json
└── tsconfig.json
```

## Technical Findings

### Instagram DOM Scraping

1. **Selectors are fragile**: Instagram uses React and generates dynamic class names. We rely on stable attributes like `aria-label`, `role`, and semantic HTML elements.

2. **Key selectors used**:
   - Posts: `article` elements
   - Usernames: `a[href^="/"][role="link"]`
   - Like button: `svg[aria-label="Like"]` / `svg[aria-label="Unlike"]`
   - Login form: `input[name="username"]`, `input[name="password"]`

3. **Scroll-based pagination**: Instagram uses infinite scroll. We scroll and wait for new content to load.

### Authentication

1. **Two-factor auth**: Not supported programmatically. Recommend exporting cookies from a logged-in browser session.

2. **Cookie format**: Playwright's `context.cookies()` returns an array of cookie objects. We serialize to JSON and store at `~/.ig-mgr/session.json`.

3. **Login detection**: We check for presence of home icon or absence of login link to determine auth state.

### Rate Limiting & Bot Detection

1. **Randomized delays**: Default 1-3 seconds between actions, configurable.

2. **Realistic user agent**: Set Chrome/Mac user agent string.

3. **Headless mode**: May be detected. Use `--headed` for debugging or if headless fails.

### Limitations

1. **Selectors may break**: Instagram frequently updates their UI. This is a known risk of web scraping.

2. **No carousel/video support**: Currently only extracts first image from posts.

3. **Comment counts**: Not always available without opening individual posts.

4. **DM threading**: Message threading is simplified; may not capture all conversation context.

5. **Private accounts**: Can only access content from accounts you follow.

## Dependencies

- **playwright**: Browser automation
- **commander**: CLI framework
- **TypeScript**: Type safety

## License

MIT
