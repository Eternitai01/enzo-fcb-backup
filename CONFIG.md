# Enzo Configuration

## API Keys & Endpoints

### Apify (Transfermarkt Scraper)
✅ **Token**: `YOUR_APIFY_TOKEN`
✅ **Actor**: `curious_coder~transfermarkt`
✅ **Base URL**: `https://api.apify.com/v2/acts`
✅ **Status**: CONFIGURED

**Usage**:
- Scrape player data (market values, contract status)
- Transfer history
- League & club information
- Daily cron job triggers this scraper

---

### API-Football
⏳ **Status**: PENDING KEY (from Carlos)
**Base URL**: `https://v3.football.api-sports.io/`

**Usage**:
- Player search (position, age, team)
- Player statistics
- Team rosters
- League standings

---

### Daily News Scraper
✅ **Status**: CONFIGURED
✅ **Schedule**: 08:00 CET daily
✅ **Outlets**: Mundo Deportivo, AS, Marca, ESPN, Goal, UOL, Globoesporte, Olé
✅ **Output**: `/data/.openclaw/workspace-enzo/data/news-feed.jsonl`

---

## Integration Status

| Component | Status | Notes |
|-----------|--------|-------|
| Apify API | ✅ Ready | Token stored in openclaw.json |
| API-Football | ⏳ Pending | Need API key from Carlos |
| Daily News Scraper | ✅ Ready | Cron job scheduled |
| Core Functions | ✅ Built | 8 main functions ready |
| Telegram Channel | ⏳ Pending | Configuration needed |
| WhatsApp Channel | ⏳ Pending | Configuration needed |
| Voice Integration | ⏳ Pending | Vapi setup needed |
| Email Integration | ⏳ Pending | SMTP setup needed |
| Web Dashboard | ⏳ Pending | Frontend build needed |

---

## Next Steps

1. **Get API-Football key** from Carlos
2. **Test Apify scraper** (fetch sample data)
3. **Connect channels** (Telegram, WhatsApp, Voice, Email)
4. **Launch beta** with real club contacts
