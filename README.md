# 🏆 Enzo & Amaya FCB — VPS Setup & Backup

FC Barcelona AI agents deployed on `claw-000016-fcb` (178.104.172.161).

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                claw-000016-fcb (Hetzner)            │
│  Docker: opt-openclaw-1                             │
│                                                      │
│  ┌─────────────────┐  ┌──────────────────┐          │
│  │   Enzo-FCB       │  │   Amaya-FCB      │          │
│  │   (Sporting Dir) │  │  (Operations)     │          │
│  │   Telegram + WA  │  │  Telegram + WA    │          │
│  └────────┬────────┘  └────────┬─────────┘          │
│           │                     │                     │
│           └──────────┬──────────┘                     │
│                      │                                │
│              ┌───────▼───────┐                        │
│              │  API Server   │                        │
│              │  (port 3101)  │                        │
│              │ FUNCTIONS.js  │                        │
│              └───────┬───────┘                        │
│                      │                                │
│              ┌───────▼───────┐                        │
│              │ API-Football  │                        │
│              │ (v3 Pro Key)  │                        │
│              └───────────────┘                        │
└─────────────────────────────────────────────────────┘
```

## Components

### 🤖 Agents
- **Enzo-FCB**: Sporting Director — player scouting, squad analysis, La Liga stats
- **Amaya-FCB**: Operations & scheduling — match schedules, club news, admin

### 📡 API Server (port 3101)
HTTP API endpoint serving 12 football data functions:
- `/playerSearch` — search players with stats
- `/getPlayerInfo` — full player profile
- `/getStandings` — league tables (140=La Liga, 39=EPL)
- `/comparePlayers` — side-by-side comparison
- `/getMarketValue` — transfer market info
- `/getFreeAgents` — search free agents
- `/getTeams` — team listings
- `/searchLeagues` — find league IDs
- `/signingWindow` — current transfer window status
- `/negotiateDeal` — deal negotiation strategy
- `/getPlayerNews` — news mentions
- `/monitorTrending` — trending players

### 💬 Channels
- **Enzo**: Telegram @Enzo_FCB_bot + WhatsApp +1 478-321-6254
- **Amaya**: Telegram @AmayaFCB_bot + WhatsApp +1 929-395-1923
- WhatsApp via Twilio + Meta Cloud API

## Configuration

### Agent Config (openclaw.json)
```json
{
  "id": "enzo-fcb",
  "model": {"primary": "anthropic/claude-sonnet-4-5"}
},
{
  "id": "amaya-fcb",
  "model": {"primary": "anthropic/claude-sonnet-4-5"}
}
```

### API Key
- **Key**: ce57667bb256e5805ec19da01f072e37
- **Plan**: Pro ($19/mo)
- **Provider**: api-football.com (API-Sports)
- **Base URL**: https://v3.football.api-sports.io
- **Season**: 2025 (2025-26 football season)

### Cron (auto-restart API server)
```
* * * * * docker exec opt-openclaw-1 sh -c "pgrep -f 'FUNCTIONS.js --server' || (cd /home/node/.openclaw/workspace/enzo-fcb && nohup env APISPORTS_KEY=<key> APISPORTS_SEASON=2025 node FUNCTIONS.js --server > /tmp/enzo-api.log 2>&1 &)"
```

## Files

| File | Purpose |
|------|---------|
| `FUNCTIONS.js` | Core API integration — 12 endpoints |
| `SOUL.md` | Enzo's identity & behavior |
| `USER.md` | João Amaral's profile & preferences |
| `TOOLS.md` | Tools reference for the agent |
| `IDENTITY.md` | Agent identity definition |
| `AGENT_TOOLS.md` | Function tool definitions |
| `CORE_FUNCTIONS.md` | Core function documentation |
| `FOOTBALL_DATA_ACCESS.md` | Data access patterns |
| `API_INTEGRATIONS.md` | Integration details |
| `CONFIG.md` | Configuration guide |
| `CHANNELS.md` | Channel mapping & setup |
| `NEWS_SCRAPER.md` | Daily news scraper info |
| `TELEGRAM_SETUP.md` | Telegram bot setup |
| `enzo-api-init.sh` | API server init script |

## Deployment
Server: 178.104.172.161 (Hetzner, claw-warm-1777109020061-ogv4)
Docker: `opt-openclaw-1` on port 18789
SSH: `ssh -i ~/.ssh/fcb_key root@178.104.172.161`
