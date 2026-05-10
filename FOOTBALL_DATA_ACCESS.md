# Football Data Infrastructure — Access Guide

**Created:** 2026-03-16 07:16 CET  
**Owner:** Amaya (CoS)  
**Shared with:** Enzo Rubio, Tania Freeman, Bernie Brooks

---

## Quick Access

The football data infrastructure is now accessible from:
- **Enzo's workspace:** `/data/.openclaw/workspace-enzo/football-data/`
- **Tania's workspace:** `/data/.openclaw/workspace-enzo/tania-freeman/football-data/`
- **Bernie's workspace:** `/data/.openclaw/workspace-enzo/bernie-brooks/football-data/`

All three are **symlinks** to the same source:
`/data/.openclaw/workspace-amaya/projects/football-data/`

---

## What You Can Do

### 1. Run Scrapers

**Scrape league regulations & salary caps:**
```bash
python3 football-data/scrapers/league_scraper.py --type leagues --priority high --limit 3
```

**Scrape contract/salary data from Capology:**
```bash
python3 football-data/scrapers/contract_scraper.py --source capology --limit 2
```

**Scrape specific club payroll:**
```bash
python3 football-data/scrapers/contract_scraper.py --type club --club "real-madrid"
```

### 2. Access Documentation

**Full project documentation:**
```bash
cat football-data/README.md
```

**Database schema:**
```bash
cat football-data/database/schema.sql
```

**Detailed plan:**
```bash
cat football-data/PLAN.md
```

### 3. View Scraped Data

After running scrapers, data is saved to:
```bash
football-data/data/league/          # League regulations
football-data/data/club/            # Club squad/news data
football-data/data/league_salary/   # League-wide salary data
football-data/data/club_salary/     # Club payroll data
```

Example:
```bash
ls -lh football-data/data/league/
cat football-data/data/league/premier_league_*.json | jq
```

---

## Database Schema Overview

**Core Tables:**
- `players` — 10,000+ profiles target
- `contracts` — 5,000+ comparables target
- `transfers` — 15,000+ career paths target
- `clubs` — Team data, budgets, salary caps
- `leagues` — 1,200+ leagues with regulations

**Views:**
- `active_contracts` — Current player contracts
- `recent_transfers` — Last 365 days
- `data_quality_summary` — Data health dashboard

---

## Data Sources Configured

### Leagues (15 configured)
- Premier League, La Liga, Serie A, Bundesliga, Ligue 1
- UEFA Champions League
- MLS, Saudi Pro League
- Eredivisie, Primeira Liga, Turkish Super Lig
- Argentine Primera, Brazilian Série A
- Championship (EFL), Segunda División

### Clubs (10 configured)
- Real Madrid, Barcelona
- Manchester City, Manchester United, Liverpool
- Bayern Munich, Paris Saint-Germain
- Juventus, Inter Milan, AC Milan

### Contract Data Sources
- **Capology** (7 major leagues)
- **Spotrac** (Premier League, MLS)

---

## Cost

**Current:** $0/month (uses existing infrastructure)

**Optional Transfermarkt API:**
- Official: €500-2000/month
- RapidAPI (unofficial): $50-200/month
- Currently NOT licensed (we use public sources only)

---

## Next Steps (Not Yet Built)

1. ⏳ Database deployment (PostgreSQL on VPS)
2. ⏳ JSON → Database importer
3. ⏳ Scheduled scraping (cron jobs)
4. ⏳ Data validation layer
5. ⏳ Transfermarkt API integration (optional)

---

## Example Workflow

**Scenario:** Tania needs salary data for Premier League players

```bash
# 1. Scrape Premier League salaries from Capology
cd /data/.openclaw/workspace-enzo/tania-freeman
python3 football-data/scrapers/contract_scraper.py --source capology --limit 1

# 2. Check output
ls -lh football-data/data/league_salary/
cat football-data/data/league_salary/capology_premier_league_*.json | jq '.data.text' | head -100

# 3. (Future) Import to database and query
psql -d football_data -c "SELECT * FROM players WHERE current_club_id IN (SELECT id FROM clubs WHERE league = 'Premier League') LIMIT 10;"
```

---

## Questions?

- **Amaya (CoS):** System architecture, deployment, access
- **Enzo:** Sports strategy, data requirements
- **Tania:** Data analysis, contract research
- **Bernie:** Transfer market intelligence

---

**Status:** 🟢 Ready to use (scraping infrastructure complete)  
**Database:** 🟡 Pending deployment
