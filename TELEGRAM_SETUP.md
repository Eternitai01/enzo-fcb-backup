# Enzo Telegram Setup

## Quick Start

### Step 1: Create Telegram Bot
1. Open Telegram
2. Search for **@BotFather**
3. Send `/newbot`
4. Follow prompts:
   - Name: "Enzo Rubio"
   - Username: "enzo_rubio_bot" (must be unique)
5. Copy the **API Token** (looks like: `123456789:ABCdefGHIjklmNOpqrsTUVwxyz`)

### Step 2: Store Token in OpenClaw
The token goes in openclaw.json under `channels.telegram`

### Step 3: Set Webhook or Polling
- Webhook: OpenClaw registers with Telegram
- Polling: OpenClaw asks Telegram for messages

Polling is simpler for testing.

---

## Bot Commands

```
/search - Find players matching criteria
/news [player] - Get latest news about player
/value [player] - Get market value & comparables
/trending - See trending players in media
/window - Check signing window status
/compare [player1] vs [player2] - Compare players
/free [position] - Find free agents
/help - Show all commands
```

---

## Example Conversations

**User**: `/search ST age:25-30 budget:50M La Liga`

**Enzo**:
```
Found 12 forwards matching criteria:

1. **Player Name** (28, Barcelona)
   Market Value: €45M
   Latest News: Transfer rumors, interested clubs
   Recommendation: Undervalued, good opportunity

2. **Player Name** (26, Real Madrid)
   Market Value: €55M
   Available: Yes
   Recommendation: Premium option, worth investment
```

---

**User**: `/news Vinicius Junior`

**Enzo**:
```
📰 Latest on Vinicius Junior

🔥 Trending: YES (28 mentions last 7 days)

Recent News:
- Mundo Deportivo: "Vinicius talks contract extension"
- Goal: "Liverpool interested in Real Madrid star"
- ESPN: "Agent hints at summer move"

Market Value: €85M
Salary Expectation: €800K/week
```

---

## Telegram Group Usage

Add Enzo to a group chat (e.g., "Barcelona Recruitment Team"):
- Mention: `@enzo_rubio_bot search ST budget:60M`
- Group members discuss recommendations
- Enzo provides real-time data

---

## Configuration in openclaw.json

```json
{
  "channels": {
    "telegram": {
      "enabled": true,
      "accounts": [
        {
          "id": "enzo_rubio",
          "token": "YOUR_BOT_TOKEN_HERE"
        }
      ]
    }
  },
  "agents": {
    "list": [
      {
        "id": "enzo",
        "channels": {
          "telegram": {
            "enabled": true,
            "accountId": "enzo_rubio"
          }
        }
      }
    ]
  }
}
```
