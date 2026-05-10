# API Integrations - Enzo Rubio

## Active Integrations

### 1. API-Football (Primary Player Data)
**Endpoint**: https://v3.football.api-sports.io/
**Use Cases**:
- Player search (position, age, team, nationality)
- Player statistics and performance
- Team rosters and lineups
- League standings and fixtures
- Countries and competition metadata

**Key Endpoints**:
- `/players` - Search/filter players
- `/players/transfers` - Transfer history
- `/teams` - Team information and rosters
- `/leagues` - League metadata
- `/seasons` - Season information

**Status**: ✅ Configured (needs API key in config)

---

### 2. Apify (Transfer Data & Market Values)
**Service**: https://apify.com/curious_coder/transfermarkt
**Use Cases**:
- Market values (real-time)
- Transfer history and rumors
- Contract status and expiration dates
- Player comparables
- Squad composition

**Mode**: Web scraping as a service (legal, reliable)
**Frequency**: Can run daily/weekly
**Status**: ✅ Available (free tier + paid)

---

## Daily News Scraper (Global Outlets)

### Outlets to Monitor
1. **Spain**: Mundo Deportivo, AS, Marca
2. **International**: ESPN, Goal.com, Sky Sports
3. **Brazil**: UOL, Globoesporte, ESPN Brasil
4. **Argentina**: Olé, La Nación, Fox Sports

### Data Collection
- **Transfer rumors** (player availability)
- **Signing news** (confirmed transfers)
- **Contract updates** (renewals, extensions)
- **Injury reports** (market impact)
- **Agent news** (negotiations, meetings)

### Storage
- Daily JSON feed: `/data/.openclaw/workspace-enzo/data/daily-news.jsonl`
- Format: `{date, source, headline, url, summary, players_mentioned, sentiment}`

### Cron Job
- **Frequency**: Daily at 08:00 CET
- **Job**: Scrape all outlets, parse for transfer news, store in JSONL
- **Enzo access**: Query latest news by date, source, player name

---

## Integration Status
- [ ] API-Football key stored in config
- [ ] Apify actor setup
- [ ] Daily scraper cron job configured
- [ ] News feed database created
- [ ] Enzo can query both APIs + news feed
