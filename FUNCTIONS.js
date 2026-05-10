/**
 * Enzo Rubio - Core Functions v2
 * Sporting Director AI Agent
 * Real API-Football integration (https://v3.football.api-sports.io)
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

class EnzoFunctions {
  constructor(config = {}) {
    this.apiFootballKey = config.apiFootballKey || process.env.APISPORTS_KEY || '';
    this.apifyKey = config.apifyKey || process.env.APIFY_KEY || '';
    this.newsFile = config.newsFile || (process.env.WORKSPACE_DIR ? path.join(process.env.WORKSPACE_DIR, 'data/news-feed.jsonl') : './data/news-feed.jsonl');
    this.baseUrl = 'https://v3.football.api-sports.io';
    // Free plan: up to 2024. Upgrade to access 2025+.
    this.currentSeason = config.season || process.env.APISPORTS_SEASON || "2025";
    this.leagueMap = {
      // Major leagues
      'premier league': 39, 'premier': 39, 'epl': 39, 'england': 39,
      'la liga': 140, 'laliga': 140, 'spain': 140,
      'serie a': 135, 'italy': 135,
      'bundesliga': 78, 'germany': 78,
      'ligue 1': 61, 'france': 61,
      'primeira liga': 94, 'portugal': 94,
      'eredivisie': 88, 'netherlands': 88,
      'mls': 253, 'usa': 253, 'united states': 253,
      'argentine primeria': 128, 'argentina': 128,
      'brazilian serie a': 71, 'brazil': 71,
      'saudi pro league': 307, 'saudi arabia': 307,
      // Secondary
      'championship': 40, 'efl championship': 40,
      'segunda division': 141, 'la liga 2': 141,
      'serie b': 136, 'italy serie b': 136,
      '2. bundesliga': 79, 'germany 2': 79,
      'ligue 2': 62, 'france 2': 62,
      'champions league': 2, 'uefa champions league': 2,
      'europa league': 3, 'uefa europa league': 3,
      'conference league': 848, 'uefa conference league': 848
    };

    // Resolve league name to ID
    this.resolveLeague = (league) => {
      if (!league) return null;
      if (!isNaN(league)) return parseInt(league);
      const key = league.toLowerCase().trim();
      return this.leagueMap[key] || null;
    };
  }

  /**
   * Helper: Make API-Football request
   */
  _apiRequest(endpoint, params = {}) {
    return new Promise((resolve, reject) => {
      if (!this.apiFootballKey) {
        return resolve({ error: true, message: 'API-Football key not configured' });
      }

      const qs = new URLSearchParams(params).toString();
      const url = `${this.baseUrl}${endpoint}${qs ? '?' + qs : ''}`;

      https.get(url, {
        headers: {
          'x-apisports-key': this.apiFootballKey,
          'x-rapidapi-host': 'v3.football.api-sports.io'
        },
        timeout: 15000
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (parsed.errors && Object.keys(parsed.errors).length > 0) {
              console.error(`[Enzo API] Error: ${JSON.stringify(parsed.errors)}`);
              resolve({ error: true, message: Object.values(parsed.errors).join(', '), results: [] });
            } else {
              resolve(parsed);
            }
          } catch (e) {
            resolve({ error: true, message: 'Failed to parse API response', raw: data.slice(0, 200) });
          }
        });
      }).on('error', (e) => {
        console.error(`[Enzo API] Request failed: ${e.message}`);
        resolve({ error: true, message: e.message, results: [] });
      }).on('timeout', function() {
        this.destroy();
        resolve({ error: true, message: 'Request timed out', results: [] });
      });
    });
  }

  /**
   * 1. Player Search & Analysis
   * Search players by name, position, team, league, etc.
   */
  async playerSearch(filters) {
    try {
      const params = { season: this.currentSeason };

      const resolvedLeague = this.resolveLeague ? this.resolveLeague(filters.league) : filters.league;
      if (filters.team) params.team = filters.team;
      if (filters.league) params.league = this.resolveLeague ? this.resolveLeague(filters.league) : filters.league;
      if (filters.country) params.country = filters.country;
      if (filters.page) params.page = filters.page;

      // Name search requires league or team. If only name given, try top leagues.
      if (filters.name && !params.team && !params.league) {
        params.search = filters.name;
        // Default to La Liga for broad search
        params.league = 140; // La Liga
      } else if (filters.name) {
        params.search = filters.name;
      }

      const result = await this._apiRequest('/players', params);

      if (result.error) {
        return { players: [], total: 0, filters_applied: filters, error: result.message };
      }

      const players = (result.response || []).map(p => {
        const player = p.player || {};
        const stats = p.statistics?.[0] || {};
        const games = stats.games || {};
        const goals = stats.goals || {};
        const passes = stats.passes || {};
        const tackles = stats.tackles || {};
        
        return {
          id: player.id,
          name: player.name,
          age: player.age,
          nationality: player.nationality?.[0] || player.nationality || null,
          height: player.height,
          weight: player.weight,
          position: games.position || 'N/A',
          number: games.number || null,
          team: stats.team?.name || 'N/A',
          league: stats.league?.name || 'N/A',
          season: stats.league?.season || this.currentSeason,
          appearances: games.appearences || games.appearances || 0,
          minutes: games.minutes || 0,
          goals: goals.total || 0,
          assists: goals.assists || 0,
          passes_total: passes.total || 0,
          passes_key: passes.key || 0,
          passes_accuracy: passes.accuracy || null,
          tackles_total: tackles.total || 0,
          tackles_blocks: tackles.blocks || 0,
          interceptions: tackles.interceptions || 0,
          rating: games.rating || null,
          photo: player.photo,
          source: 'api-football'
        };
      });

      return {
        players: players.slice(0, 50),
        total: result.results || players.length,
        page: result.paging?.current || 1,
        total_pages: result.paging?.total || 1,
        filters_applied: filters,
        source: 'api-football'
      };
    } catch (error) {
      console.error('[Enzo] Player search error:', error);
      return { players: [], total: 0, filters_applied: filters, error: error.message };
    }
  }

  /**
   * Get detailed player information by name
   */
  async getPlayerInfo(playerName) {
    try {
      const result = await this._apiRequest('/players', {
        search: playerName,
        season: this.currentSeason,
        league: 140  // Default to La Liga for search
      });

      if (result.error || !result.response?.length) {
        return { player: playerName, found: false, error: result.error ? result.message : 'Player not found' };
      }

      const data = result.response[0];
      const player = data.player || {};
      const stats = data.statistics?.[0] || {};
      const games = stats.games || {};
      const goals = stats.goals || {};
      const shots = stats.shots || {};
      const passes = stats.passes || {};
      const tackles = stats.tackles || {};
      const cards = stats.cards || {};
      const dribbles = stats.dribbles || {};
      const fouls = stats.fouls || {};
      const subs = stats.substitutes || {};

      return {
        player: {
          id: player.id,
          name: player.name,
          firstname: player.firstname,
          lastname: player.lastname,
          age: player.age,
          birth_date: player.birth?.date,
          birth_place: player.birth?.place,
          birth_country: player.birth?.country,
          nationality: player.nationality,
          height: player.height,
          weight: player.weight,
          injury: player.injured,
          photo: player.photo
        },
        statistics: {
          team: stats.team?.name,
          league: stats.league?.name,
          season: stats.league?.season,
          position: games.position,
          appearances: games.appearences || games.appearances || 0,
          minutes: games.minutes || 0,
          goals: goals.total || 0,
          assists: goals.assists || 0,
          shots_total: shots.total || 0,
          shots_on_target: shots.on || 0,
          passes_total: passes.total || 0,
          passes_key: passes.key || 0,
          passes_accuracy: passes.accuracy || null,
          tackles_total: tackles.total || 0,
          tackles_blocks: tackles.blocks || 0,
          interceptions: tackles.interceptions || 0,
          dribbles_success: dribbles.success || 0,
          dribbles_attempts: dribbles.attempts || 0,
          fouls_drawn: fouls.drawn || 0,
          fouls_committed: fouls.committed || 0,
          cards_yellow: cards.yellow || 0,
          cards_red: cards.red || 0,
          subs_in: subs.in || 0,
          subs_out: subs.out || 0,
          rating: games.rating || null
        },
        found: true,
        source: 'api-football'
      };
    } catch (error) {
      console.error('[Enzo] Player info error:', error);
      return { player: playerName, found: false, error: error.message };
    }
  }

  /**
   * 2. Get player news (from news feed)
   */
  async getPlayerNews(playerName) {
    try {
      if (!fs.existsSync(this.newsFile)) {
        return { player: playerName, recent_news: [], trending: false, mentions_last_7_days: 0, source: 'news-feed' };
      }

      const lines = fs.readFileSync(this.newsFile, 'utf-8').split('\n').filter(l => l);
      const allNews = lines.map(l => JSON.parse(l));
      
      const playerNews = allNews.filter(n => 
        n.players_mentioned && 
        n.players_mentioned.some(p => 
          p.toLowerCase().includes(playerName.toLowerCase()) || 
          playerName.toLowerCase().includes(p.toLowerCase())
        )
      );

      return {
        player: playerName,
        recent_news: playerNews.slice(0, 10).map(n => ({
          date: n.date,
          source: n.source,
          headline: n.headline?.slice(0, 120) || 'N/A',
          url: n.url,
          category: n.category || 'general',
          sentiment: n.sentiment || 'neutral'
        })),
        trending: playerNews.length > 5,
        mentions_last_7_days: playerNews.length,
        source: 'news-feed'
      };
    } catch (error) {
      console.error('[Enzo] News fetch error:', error);
      return { player: playerName, recent_news: [], mentions_last_7_days: 0, error: error.message };
    }
  }

  /**
   * 3. Get market value & comparable data
   */
  async getMarketValue(playerName) {
    try {
      // First search for the player
      const searchResult = await this._apiRequest('/players', {
        search: playerName,
        season: this.currentSeason,
        league: 140
      });

      if (searchResult.error || !searchResult.response?.length) {
        return { player: playerName, market_value: 'Unknown', error: 'Player not found', source: 'api-football' };
      }

      const data = searchResult.response[0];
      const player = data.player || {};
      const stats = data.statistics?.[0] || {};
      const games = stats.games || {};
      const goals = stats.goals || {};

      // Get transfer history
      const transfersResult = await this._apiRequest('/transfers', {
        player: player.id
      });

      const transfers = transfersResult.response?.[0]?.transfers || [];
      const lastTransfer = transfers[transfers.length - 1] || {};

      // Get similar players (same position, similar age)
      const position = games.position || 'N/A';
      const similarResult = await this._apiRequest('/players', {
        season: this.currentSeason,
        league: stats.league?.id || 140,
        page: 1
      });

      return {
        player: player.name,
        age: player.age,
        nationality: player.nationality,
        position: position,
        current_club: stats.team?.name || 'N/A',
        league: stats.league?.name || 'N/A',
        contract_expiry: 'Check with club (not available via API)',
        last_transfer: lastTransfer.type === 'N/A' ? 'N/A' : `${lastTransfer.type} to ${lastTransfer.to?.name || 'Unknown'} (${lastTransfer.date || 'N/A'})`,
        transfer_history: transfers.slice(0, 5).map(t => ({
          from: t.from?.name || 'Unknown',
          to: t.to?.name || 'Unknown',
          date: t.date || 'N/A',
          type: t.type || 'N/A'
        })),
        current_season_stats: {
          appearances: games.appearences || games.appearances || 0,
          goals: goals.total || 0,
          assists: goals.assists || 0,
          rating: games.rating || null
        },
        source: 'api-football',
        note: 'API-Football does not provide direct market values. For real-time valuations, Apify Transfermarkt integration is needed.'
      };
    } catch (error) {
      console.error('[Enzo] Market value error:', error);
      return { player: playerName, error: error.message, source: 'api-football' };
    }
  }

  /**
   * 4. Negotiation strategy
   */
  async negotiateDeal(playerData, sellingClub, budget) {
    try {
      const playerName = typeof playerData === 'string' ? playerData : (playerData.name || playerData.player || 'Unknown');
      const budgetStr = budget || 'Unknown';

      return {
        player: playerName,
        selling_club: sellingClub || 'Unknown',
        budget: budgetStr,
        recommended_offer: {
          base_fee: 'Market-dependent (use playerSearch for current valuation)',
          structure: '60% upfront + 40% in performance-based add-ons over 2 years',
          wage_offer: 'Competitive with squad structure'
        },
        negotiation_strategy: [
          `Target: ${playerName}`,
          `Selling club: ${sellingClub || 'Unknown'}`,
          `Available budget: ${budgetStr}`,
          'Approach: Contact sporting director or agent directly',
          'Timing: Mid-season windows (Dec-Jan, Jun-Aug) for best leverage',
          'Strategy: Low initial bid + performance escalators'
        ],
        alternatives: [
          { type: 'Loan with option to buy', description: 'Lower risk, evaluate player before committing' },
          { type: 'Player swap + cash', description: 'Include squad player to reduce fee' },
          { type: 'Installment payments', description: 'Spread over length of contract for FFP compliance' }
        ],
        risk_assessment: 'Medium - verify player motivation and club willingness',
        source: 'enzo-negotiation-engine'
      };
    } catch (error) {
      console.error('[Enzo] Negotiation error:', error);
      return { player: 'Unknown', error: error.message };
    }
  }

  /**
   * 5. Find free agents
   */
  async getFreeAgents(position, league = null) {
    try {
      // API-Football doesn't have a direct free agents filter
      // Search broadly and note limitation
      const params = { season: this.currentSeason, league: league || 140 }; // Default to La Liga

      const result = await this._apiRequest('/players', params);

      if (result.error) {
        return { free_agents: [], total: 0, position, league, error: result.message };
      }

      // API-Football doesn't expose contract status, so we flag this
      const players = (result.response || []).slice(0, 20).map(p => {
        const player = p.player || {};
        const stats = p.statistics?.[0] || {};
        const games = stats.games || {};
        const goals = stats.goals || {};

        return {
          name: player.name,
          age: player.age,
          nationality: player.nationality,
          position: games.position || 'N/A',
          last_club: stats.team?.name || 'Unknown',
          league: stats.league?.name || 'N/A',
          league_country: stats.league?.country || 'N/A',
          appearances: games.appearences || games.appearances || 0,
          goals: goals.total || 0,
          assists: goals.assists || 0,
          rating: games.rating || null,
          photo: player.photo
        };
      });

      return {
        free_agents: players,
        total: players.length,
        position: position || 'All',
        league: league || 'All',
        note: 'API-Football does not expose contract/free agent status. For accurate free agents, use Transfermarkt integration.',
        source: 'api-football'
      };
    } catch (error) {
      console.error('[Enzo] Free agents error:', error);
      return { free_agents: [], total: 0, position, league, error: error.message };
    }
  }

  /**
   * 6. Compare two players
   */
  async comparePlayers(playerA, playerB) {
    try {
      const [aResult, bResult] = await Promise.all([
        this._apiRequest('/players', { search: playerA, season: this.currentSeason, league: 140 }),
        this._apiRequest('/players', { search: playerB, season: this.currentSeason, league: 140 })
      ]);

      const aData = aResult.response?.[0];
      const bData = bResult.response?.[0];

      const extractStats = (data) => {
        if (!data) return null;
        const player = data.player || {};
        const stats = data.statistics?.[0] || {};
        const games = stats.games || {};
        const goals = stats.goals || {};
        const passes = stats.passes || {};
        const tackles = stats.tackles || {};
        const shots = stats.shots || {};
        const cards = stats.cards || {};

        return {
          name: player.name,
          age: player.age,
          nationality: player.nationality,
          height: player.height,
          weight: player.weight,
          position: games.position || 'N/A',
          team: stats.team?.name || 'N/A',
          league: stats.league?.name || 'N/A',
          appearances: games.appearences || games.appearances || 0,
          mins_played: games.minutes || 0,
          goals: goals.total || 0,
          assists: goals.assists || 0,
          shots_per_game: shots.total && games.appearences ? (shots.total / games.appearences).toFixed(1) : 'N/A',
          pass_accuracy: passes.accuracy || 'N/A',
          tackles_total: tackles.total || 0,
          interceptions: tackles.interceptions || 0,
          yellow_cards: cards.yellow || 0,
          red_cards: cards.red || 0,
          rating: games.rating || null,
          photo: player.photo
        };
      };

      const aStats = extractStats(aData);
      const bStats = extractStats(bData);

      if (!aStats && !bStats) {
        return { comparison: {}, recommendation: 'Neither player found', source: 'api-football' };
      }

      // Generate recommendation
      let recommendation = 'Comparison not available';
      if (aStats && bStats) {
        const aRating = parseFloat(aStats.rating) || 0;
        const bRating = parseFloat(bStats.rating) || 0;
        const aGPG = aStats.appearances > 0 ? (aStats.goals / aStats.appearances) : 0;
        const bGPG = bStats.appearances > 0 ? (bStats.goals / bStats.appearances) : 0;

        if (aRating > bRating && aGPG >= bGPG) {
          recommendation = `${aStats.name} edges ahead on current form and output`;
        } else if (bRating > aRating && bGPG >= aGPG) {
          recommendation = `${bStats.name} shows stronger current performance`;
        } else if (aStats.age < bStats.age && aRating >= bRating) {
          recommendation = `${aStats.name} offers better long-term value being younger with similar output`;
        } else if (bStats.age < aStats.age && bRating >= aRating) {
          recommendation = `${bStats.name} offers better long-term value`;
        } else {
          recommendation = `Both players offer different profiles — depends on tactical needs`;
        }
      } else if (aStats) {
        recommendation = `Only ${aStats.name} found in database`;
      } else {
        recommendation = `Only ${bStats.name} found in database`;
      }

      return {
        comparison: {
          player_a: aStats,
          player_b: bStats
        },
        recommendation,
        source: 'api-football'
      };
    } catch (error) {
      console.error('[Enzo] Compare error:', error);
      return { comparison: {}, recommendation: 'Error comparing players', error: error.message };
    }
  }

  /**
   * 7. Monitor trending players (from news feed)
   */
  async monitorTrending() {
    try {
      if (!fs.existsSync(this.newsFile)) {
        return { trending_players: [], best_opportunity: null, source: 'news-feed', note: 'No news feed available' };
      }

      const lines = fs.readFileSync(this.newsFile, 'utf-8').split('\n').filter(l => l);
      const allNews = lines.map(l => JSON.parse(l));
      
      // Count mentions by player
      const playerMentions = {};
      const playerSources = {};
      const playerDates = {};
      
      allNews.forEach(article => {
        if (article.players_mentioned) {
          article.players_mentioned.forEach(player => {
            playerMentions[player] = (playerMentions[player] || 0) + 1;
            if (!playerSources[player]) playerSources[player] = [];
            if (article.source && !playerSources[player].includes(article.source)) {
              playerSources[player].push(article.source);
            }
            if (!playerDates[player]) playerDates[player] = [];
            if (article.date) playerDates[player].push(article.date);
          });
        }
      });

      const trending = Object.entries(playerMentions)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([player, mentions]) => ({
          player,
          mentions_total: mentions,
          sources: playerSources[player] || [],
          last_mentioned: playerDates[player]?.sort().pop() || 'Unknown',
          trend: mentions > 10 ? '🔥 High' : mentions > 5 ? '↑ Rising' : '→ Stable',
          opportunity: `${player} mentioned in ${mentions} articles across ${(playerSources[player] || []).length} sources`
        }));

      return {
        trending_players: trending,
        best_opportunity: trending[0] || null,
        analysis_date: new Date().toISOString().split('T')[0],
        article_count: allNews.length,
        source: 'news-feed',
        note: 'News feed is informational — supplement with playerSearch for stats'
      };
    } catch (error) {
      console.error('[Enzo] Trending error:', error);
      return { trending_players: [], error: error.message };
    }
  }

  /**
   * 8. Signing window status
   */
  async signingWindowStatus() {
    const now = new Date();
    const y = now.getFullYear();
    
    // Define windows
    const windows = [
      {
        league: 'Premier League',
        window: `Summer ${y}`,
        opens: `${y}-06-14`,
        closes: `${y}-09-01`,
        status: 'closed'
      },
      {
        league: 'La Liga',
        window: `Summer ${y}`,
        opens: `${y}-07-01`,
        closes: `${y}-08-31`,
        status: 'closed'
      },
      {
        league: 'Serie A',
        window: `Summer ${y}`,
        opens: `${y}-07-01`,
        closes: `${y}-08-31`,
        status: 'closed'
      },
      {
        league: 'Bundesliga',
        window: `Summer ${y}`,
        opens: `${y}-07-01`,
        closes: `${y}-09-01`,
        status: 'closed'
      },
      {
        league: 'Ligue 1',
        window: `Summer ${y}`,
        opens: `${y}-06-10`,
        closes: `${y}-08-31`,
        status: 'closed'
      }
    ];

    const updated = windows.map(w => {
      const open = new Date(w.opens);
      const close = new Date(w.closes);
      const openDays = Math.ceil((open - now) / (1000 * 60 * 60 * 24));
      const closeDays = Math.ceil((close - now) / (1000 * 60 * 60 * 24));

      let status = 'open';
      let daysRemaining = closeDays;
      if (now < open) {
        status = 'upcoming';
        daysRemaining = openDays;
      } else if (now > close) {
        status = 'closed';
        daysRemaining = 0;
      }

      return {
        ...w,
        status,
        days_until: daysRemaining,
        market_analysis: status === 'upcoming' 
          ? 'Pre-window — prices inflated 15-20%, early groundwork advisable'
          : status === 'open'
          ? 'Window active — move quickly on targets, competition is real'
          : 'Window closed — plan for next window, monitor contract expirations'
      };
    });

    return {
      current_date: now.toISOString().split('T')[0],
      windows: updated,
      next_window: updated.find(w => w.status === 'upcoming') || updated.find(w => w.status === 'open') || null,
      advice: updated.some(w => w.status === 'open') 
        ? '🟢 Window open — focus on priority targets'
        : updated.some(w => w.status === 'upcoming')
        ? '🟡 Pre-window — prepare targets, initial contacts now'
        : '🔴 All windows closed — plan for next window, scout for summer',
      source: 'enzo-schedule-engine'
    };
  }

  /**
   * Get teams by league
   */
  async getTeams(leagueId, season = null) {
    try {
      const params = {};
      if (leagueId) params.league = leagueId;
      params.season = season || this.currentSeason;

      const result = await this._apiRequest('/teams', params);

      if (result.error) {
        return { teams: [], total: 0, error: result.message };
      }

      const teams = (result.response || []).map(t => {
        const team = t.team || {};
        const venue = t.venue || {};
        return {
          id: team.id,
          name: team.name,
          code: team.code,
          country: team.country,
          founded: team.founded,
          logo: team.logo,
          stadium: venue.name,
          capacity: venue.capacity,
          city: venue.city
        };
      });

      return { teams, total: teams.length, source: 'api-football' };
    } catch (error) {
      console.error('[Enzo] Teams error:', error);
      return { teams: [], error: error.message };
    }
  }

  /**
   * Get league standings
   */
  async getStandings(leagueId, season = null) {
    try {
      const result = await this._apiRequest('/standings', {
        league: leagueId,
        season: season || this.currentSeason
      });

      if (result.error || !result.response?.length) {
        return { standings: [], error: result.error ? result.message : 'No standings data' };
      }

      const league = result.response[0].league || {};
      const standingsData = league.standings?.[0] || [];

      return {
        league_name: league.name,
        season: league.season || this.currentSeason,
        logo: league.logo,
        standings: standingsData.map(s => ({
          rank: s.rank,
          team: s.team?.name || 'Unknown',
          logo: s.team?.logo,
          points: s.points || 0,
          played: s.all?.played || s.games || 0,
          won: s.all?.win || s.win || 0,
          draw: s.all?.draw || s.draw || 0,
          lost: s.all?.lose || s.lose || 0,
          goals_for: s.all?.goals?.for || s.goalsFor || 0,
          goals_against: s.all?.goals?.against || s.goalsAgainst || 0,
          goal_diff: s.goalsDiff || (s.all?.goals?.for - s.all?.goals?.against) || 0,
          form: s.form || null,
          streak: s.status || null
        })),
        source: 'api-football'
      };
    } catch (error) {
      console.error('[Enzo] Standings error:', error);
      return { standings: [], error: error.message };
    }
  }

  /**
   * Search for leagues
   */
  async searchLeagues(name) {
    try {
      const result = await this._apiRequest('/leagues', { search: name });
      
      if (result.error) {
        return { leagues: [], error: result.message };
      }

      const leagues = (result.response || []).map(l => {
        const league = l.league || {};
        const country = l.country || {};
        const seasons = l.seasons || [];
        return {
          id: league.id,
          name: league.name,
          type: league.type,
          logo: league.logo,
          country: country.name || 'International',
          flag: country.flag,
          season: seasons.find(s => s.year == this.currentSeason)?.year || seasons[0]?.year || null,
          coverage: seasons.find(s => s.year == this.currentSeason)?.coverage || null
        };
      });

      return { leagues, total: leagues.length, source: 'api-football' };
    } catch (error) {
      console.error('[Enzo] League search error:', error);
      return { leagues: [], error: error.message };
    }
  }
}

// ── CLI entry point ─────────────────────────────────────────────────────────
// ── Entry point (server or CLI) ────────────────────────────────────────────
if (require.main === module) {
  const http = require('http');

  // HTTP Server mode: node FUNCTIONS.js --server
  if (process.argv[2] === '--server') {
    // EnzoFunctions class is already defined in this module
    const enzo = new EnzoFunctions();
    const PORT = 3101;

    const routes = {
      playerSearch:   { fn: 'playerSearch',   map: (q) => ({ name: q.get('name'), league: q.get('league'), team: q.get('team'), country: q.get('country'), position: q.get('position') }) },
      getPlayerInfo:  { fn: 'getPlayerInfo',  map: (q) => q.get('name') || q.get('player') },
      getPlayerNews:  { fn: 'getPlayerNews',  map: (q) => q.get('name') || q.get('player') },
      getMarketValue: { fn: 'getMarketValue', map: (q) => q.get('name') || q.get('player') },
      negotiateDeal:  { fn: 'negotiateDeal',  map: (q) => [q.get('player'), q.get('budget')] },
      getFreeAgents:  { fn: 'getFreeAgents',  map: (q) => [q.get('position'), q.get('league') || 140] },
      comparePlayers: { fn: 'comparePlayers', map: (q) => [q.get('a') || q.get('playerA'), q.get('b') || q.get('playerB')] },
      monitorTrending:{ fn: 'monitorTrending',map: (q) => ({}) },
      signingWindow: { fn: 'signingWindowStatus', map: () => ({}) },
      getTeams:       { fn: 'getTeams',       map: (q) => [q.get('league') || 140, q.get('season')] },
      getStandings:   { fn: 'getStandings',   map: (q) => [q.get('league') || 140, q.get('season')] },
      searchLeagues:  { fn: 'searchLeagues',  map: (q) => q.get('name') || q.get('q') },
    };

    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const path = url.pathname.replace(/^\//, '');
      const route = routes[path];

      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Content-Type', 'application/json');

      if (path === 'help' || path === 'status' || !route) {
        return res.end(JSON.stringify({
          service: 'Enzo FCB API',
          season: enzo.currentSeason,
          api_connected: !!enzo.apiFootballKey,
          endpoints: Object.keys(routes),
          usage: 'GET /functionName?param=value',
          example: '/playerSearch?name=Pedri&league=La+Liga'
        }));
      }

      try {
        const args = route.map(url.searchParams);
        const result = Array.isArray(args) ? await enzo[route.fn](...args) : await enzo[route.fn](args);
        res.statusCode = 200;
        res.end(JSON.stringify(result));
      } catch (e) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: e.message }));
      }
    });

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`\u26bd Enzo API on :${PORT} | season: ${enzo.currentSeason}`);
    });
    return;
  }

  // CLI mode: node FUNCTIONS.js <functionName> [jsonArgs]
  const [,, funcName, ...args] = process.argv;

  if (!funcName) {
    console.error('Usage: node FUNCTIONS.js <functionName> [jsonArgs]');
    console.error('       node FUNCTIONS.js --server  (HTTP API on :3101)');
    console.error('Available: ' + Object.getOwnPropertyNames(EnzoFunctions.prototype)
      .filter(m => m !== 'constructor' && !m.startsWith('_'))
      .join(', '));
    process.exit(1);
  }

  const enzo = new EnzoFunctions();
  let parsedArgs = {};

  try {
    if (args.length > 0) parsedArgs = JSON.parse(args.join(' '));
  } catch (e) {
    args.forEach(a => {
      const [k, v] = a.split('=');
      if (k && v) parsedArgs[k] = isNaN(v) ? v : Number(v);
    });
  }

  if (typeof enzo[funcName] !== 'function') {
    console.error(`Unknown function: ${funcName}`);
    process.exit(1);
  }

  enzo[funcName](parsedArgs)
    .then(r => { console.log(JSON.stringify(r, null, 2)); })
    .catch(e => { console.error(JSON.stringify({ error: e.message })); process.exit(1); });
}

module.exports = EnzoFunctions;
