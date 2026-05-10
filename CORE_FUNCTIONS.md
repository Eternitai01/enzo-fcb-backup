# Enzo Core Functions

## Main Capabilities

### 1. player_search(filters)
**Purpose**: Find players matching criteria
**Inputs**:
- position: "ST", "CM", "LB", etc.
- age_min/age_max: 18-35
- league: "La Liga", "Premier League", etc.
- budget: €1M-€100M
- nationality: "Spain", "Brazil", etc.
- contract_status: "Active", "Free Agent", "Expiring"

**Output**:
```json
{
  "players": [
    {
      "id": "player_id",
      "name": "Player Name",
      "age": 27,
      "position": "ST",
      "club": "Club Name",
      "league": "La Liga",
      "market_value": "€45M",
      "contract_expiry": "2027-06-30",
      "salary": "€500K/week",
      "rating": 8.2,
      "source": "api-football"
    }
  ],
  "total": 145,
  "filters_applied": {...}
}
```

**API**: Uses API-Football `/players` endpoint

---

### 2. get_player_news(player_name)
**Purpose**: Get latest news about a player
**Input**: Player name (e.g., "Vinicius Junior")

**Output**:
```json
{
  "player": "Vinicius Junior",
  "recent_news": [
    {
      "date": "2026-03-14",
      "source": "mundo-deportivo",
      "headline": "Vinicius talks transfer",
      "url": "https://...",
      "category": "transfer|injury|renewal",
      "sentiment": "positive|neutral|negative"
    }
  ],
  "trending": true,
  "mentions_last_7_days": 23
}
```

**Source**: Daily news feed (JSONL)

---

### 3. get_market_value(player_id)
**Purpose**: Get detailed market valuation
**Input**: Player ID or name

**Output**:
```json
{
  "player": "Player Name",
  "market_value": "€45M",
  "comparable_sales": [
    {"player": "Similar Player", "price": "€42M", "date": "2025-11"}
  ],
  "salary_expectation": "€600K/week",
  "transfer_fee_estimate": "€50-55M",
  "risk_factors": ["Injury history", "Age"],
  "source": "apify-transfermarkt"
}
```

**API**: Uses Apify (Transfermarkt data)

---

### 4. negotiate_deal(player, club, budget)
**Purpose**: Create negotiation strategy
**Input**:
- player: Player object
- club: Selling club
- budget: Available budget
- goals: ["young", "experienced", "versatile"]

**Output**:
```json
{
  "player": "Player Name",
  "selling_club": "Club A",
  "buying_club": "Club B",
  "budget": "€45M",
  "recommended_offer": {
    "base_fee": "€40M",
    "add_ons": "€5M (based on appearances)",
    "structure": "60% upfront, 40% over 2 years",
    "wage_offer": "€500K/week"
  },
  "alternatives": [
    {"type": "Player swap", "players": ["Player X"], "fee_adjustment": "-€8M"}
  ],
  "negotiation_strategy": [
    "Position: player's contract expires June 2027 (leverage)",
    "Approach: Direct to agent, offer performance bonuses",
    "Timeline: 2 weeks to finalize"
  ],
  "risk_assessment": "Low - player motivated to move"
}
```

**Logic**: Based on market value, player motivation, selling club needs

---

### 5. get_free_agents(position, league)
**Purpose**: Find available free agents
**Input**:
- position: "ST", "CM", etc.
- league: "Premier League", etc. (optional)

**Output**:
```json
{
  "free_agents": [
    {
      "name": "Player Name",
      "position": "ST",
      "age": 32,
      "last_club": "Club Name",
      "market_value": "€8M",
      "availability": "Immediate",
      "wage_expectation": "€300K/week",
      "reason_free": "Contract expired June 2025"
    }
  ],
  "total": 34
}
```

**Source**: API-Football (contract status = expired)

---

### 6. compare_players(player_a, player_b)
**Purpose**: Compare two players side-by-side
**Input**: Player A ID, Player B ID

**Output**:
```json
{
  "comparison": {
    "name": ["Player A", "Player B"],
    "age": [27, 29],
    "position": ["ST", "ST"],
    "market_value": ["€45M", "€38M"],
    "goals_per_season": [15, 12],
    "assists_per_season": [3, 5],
    "rating": [8.2, 7.9],
    "price_per_goal": ["€3M", "€3.2M"]
  },
  "recommendation": "Player A - better goal scorer, younger",
  "source": "api-football + apify"
}
```

---

### 7. monitor_trending()
**Purpose**: What players are trending in media (opportunity detection)
**Input**: None (daily analysis)

**Output**:
```json
{
  "trending_players": [
    {
      "player": "Player Name",
      "mentions_7_days": 28,
      "mentions_24_hours": 7,
      "trend": "↑ increasing",
      "sources": ["mundo-deportivo", "as", "goal"],
      "reason": "Transfer rumors",
      "player_market_value": "€35M",
      "opportunity": "Available before competition knows"
    }
  ],
  "best_opportunity": "Player X - trending but undervalued",
  "analysis_date": "2026-03-14"
}
```

**Source**: Daily news feed analysis

---

### 8. signing_window_status()
**Purpose**: Current signing window opportunities
**Input**: None

**Output**:
```json
{
  "current_date": "2026-03-14",
  "windows": [
    {
      "league": "La Liga",
      "window": "Summer 2026",
      "opens": "2026-07-01",
      "closes": "2026-08-31",
      "days_until_open": 139,
      "market_analysis": "Pre-summer window - prices inflated 15-20%",
      "advice": "Wait for official window for better deals"
    }
  ],
  "next_deadline": "2026-08-31 23:00 CET",
  "early_movers": ["Club A", "Club B"],
  "best_time_to_buy": "Last week of August (panic selling)"
}
```

---

## Implementation Notes

All functions integrate with:
- **API-Football**: Player data, stats, transfers
- **Apify**: Market values, contract details
- **Daily News Feed**: Trending players, rumors
- **Enzo memory**: Store search results, past negotiations

Functions are called via:
- Telegram/WhatsApp: User types request
- Voice: Enzo listens and executes
- Email: Detailed reports generated
- Web Dashboard: Interactive search interface
