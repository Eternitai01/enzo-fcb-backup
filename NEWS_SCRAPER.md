# Daily News Scraper Configuration

## Outlets & Sources

### Primary Outlets
| Region | Outlet | URL | Focus |
|--------|--------|-----|-------|
| Spain | Mundo Deportivo | mundodeportivos.com | Barcelona, La Liga, Spanish football |
| Spain | AS | as.com | Real Madrid, La Liga, Spanish football |
| Spain | Marca | marca.com | Spanish football, general sports |
| International | ESPN | espn.com | Global football, all leagues |
| International | Goal.com | goal.com | International football news |
| International | Sky Sports | skysports.com | Premier League, European football |
| Brazil | UOL | uol.com.br | Brazilian football |
| Brazil | Globoesporte | globoesporte.globo.com | Brazilian football |
| Brazil | ESPN Brasil | espn.com.br | Brazilian sports |
| Argentina | Olé | ole.com.ar | Argentine football |
| Argentina | La Nación | lanacion.com.ar | Argentine news/sports |
| Argentina | Fox Sports | foxsportsla.com | Latin American sports |

## Data Extraction Strategy

### Keywords to Catch
- Transfer, traspaso, mercado
- Fichaje, fichado, fichando
- Rumor, rumores, bruit
- Libre, free agent, agente libre
- Renovación, renewal, contrato
- Lesión, injury, injured
- Oferta, offer, bid
- Reunión, meeting, negocios

### For Each Article
```json
{
  "date": "2026-03-14",
  "source": "mundo-deportivo",
  "headline": "Article headline",
  "url": "https://...",
  "summary": "1-2 sentence summary",
  "players_mentioned": ["player1", "player2"],
  "clubs_mentioned": ["club1", "club2"],
  "category": "transfer|injury|renewal|contract",
  "confidence": 0.95
}
```

## Scraping Method

### Option A: Puppeteer/Cheerio (Custom)
- Pro: Full control, no external deps
- Con: Need to maintain each site's parsing

### Option B: Apify (Recommended)
- Pro: Maintained, reliable, legal
- Con: Paid (but has free tier)

### Option C: RSS Feeds
- Pro: Simple, fast
- Con: Not all outlets have good RSS

**Recommendation**: Apify for major outlets + RSS where available

## Storage Location
- Path: `/data/.openclaw/workspace-enzo/data/news-feed.jsonl`
- Format: JSONL (one JSON per line for easy streaming)
- Retention: 90 days rolling

## Cron Job Details
```
Schedule: Daily 08:00 CET (after morning news drops)
Duration: ~30 mins (scrape all outlets)
Retry: If failure, retry at 14:00 and 20:00
Alert: Email/Telegram if scrape fails >2 hours
```

## Enzo Integration
Enzo can query:
- `news_search(player_name)` - Find all news mentioning player
- `news_latest()` - Get last 24h news
- `news_by_source(source)` - Get news from specific outlet
- `news_by_club(club)` - Get all news about club
- `news_trending()` - What players are trending in media
