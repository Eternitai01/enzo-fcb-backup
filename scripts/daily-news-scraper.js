#!/usr/bin/env node

/**
 * Daily News Scraper for Enzo Rubio - Optimized Version
 * Scrapes global football outlets for transfer news
 * Run daily at 08:00 CET via cron
 * 
 * Fetches from: Mundo Deportivo, AS, Marca, ESPN, Goal, UOL, Globoesporte, Olé
 */

const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
  dataDir: path.join(__dirname, '../data'),
  newsFile: path.join(__dirname, '../data/news-feed.jsonl'),
  outlets: [
    { name: 'marca', url: 'https://www.marca.com', region: 'Spain', type: 'spanish' },
    { name: 'as', url: 'https://www.as.com', region: 'Spain', type: 'spanish' },
    { name: 'espn', url: 'https://www.espn.com/soccer/', region: 'International', type: 'english' },
    { name: 'goal', url: 'https://www.goal.com/en/', region: 'International', type: 'english' },
    { name: 'skysports', url: 'https://www.skysports.com/football', region: 'UK', type: 'english' },
    { name: 'ole', url: 'https://www.ole.com.ar', region: 'Argentina', type: 'spanish' },
  ],
  keywords: [
    'transfer', 'traspaso', 'mercado', 'fichaje', 'fichado',
    'rumor', 'rumores', 'libre', 'free agent', 'agente libre',
    'renovación', 'renewal', 'contrato', 'contract',
    'lesión', 'injury', 'injured', 'oferta', 'bid',
    'reunión', 'meeting', 'deal', 'acuerdo'
  ],
  timeout: 8000,
  maxArticlesPerOutlet: 5
};

/**
 * Fetch content from a URL with timeout
 */
function fetchContent(url) {
  return new Promise((resolve, reject) => {
    const timeoutHandle = setTimeout(() => {
      reject(new Error('Fetch timeout'));
    }, CONFIG.timeout);
    
    const https = url.startsWith('https') ? require('https') : require('http');
    https.get(url, { 
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: CONFIG.timeout
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        clearTimeout(timeoutHandle);
        resolve(data);
      });
    }).on('error', (err) => {
      clearTimeout(timeoutHandle);
      reject(err);
    });
  });
}

/**
 * Extract headlines and links from HTML content
 */
function extractHeadlines(html, source) {
  const headlines = [];
  
  // Extract text from h1-h4 tags and common article containers
  const h1Matches = html.match(/<h[1-4][^>]*>([^<]+)<\/h[1-4]>/gi) || [];
  const aMatches = html.match(/<a[^>]*title="([^"]+)"[^>]*>/gi) || [];
  const metaMatches = html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"/gi) || [];
  
  h1Matches.forEach(match => {
    const text = match.replace(/<[^>]+>/g, '').trim();
    if (text.length > 10 && text.length < 300) {
      headlines.push(text);
    }
  });
  
  aMatches.forEach(match => {
    const text = match.match(/title="([^"]+)"/)[1];
    if (text.length > 10 && text.length < 300) {
      headlines.push(text);
    }
  });
  
  metaMatches.forEach(match => {
    const text = match.match(/content="([^"]+)"/)[1];
    if (text.length > 10) {
      headlines.push(text);
    }
  });
  
  // Remove duplicates
  return [...new Set(headlines)].map((h, i) => ({
    text: h,
    url: `${source}#article-${i}`,
    rank: i
  }));
}

/**
 * Check if headline contains transfer-related keywords
 */
function containsTransferKeyword(text) {
  const lowerText = text.toLowerCase();
  return CONFIG.keywords.some(keyword => lowerText.includes(keyword.toLowerCase()));
}

/**
 * Extract club names from text
 */
function extractClubs(text) {
  const clubs = [];
  const commonClubs = [
    'Real Madrid', 'Barcelona', 'Manchester United', 'Manchester City', 'Liverpool',
    'PSG', 'Paris Saint-Germain', 'Bayern Munich', 'Juventus', 'AC Milan', 'Inter',
    'Chelsea', 'Arsenal', 'Tottenham', 'Benfica', 'Porto', 'Ajax',
    'Atletico Madrid', 'Valencia', 'Sevilla', 'Real Sociedad', 'Villarreal',
    'Flamengo', 'Palmeiras', 'Corinthians', 'São Paulo', 'Santos', 'Botafogo',
    'River Plate', 'Boca Juniors', 'Independiente', 'Racing', 'Napoli',
    'Lazio', 'Roma', 'Fiorentina', 'Atalanta', 'Sassuolo'
  ];
  
  commonClubs.forEach(club => {
    if (text.toLowerCase().includes(club.toLowerCase())) {
      clubs.push(club);
    }
  });
  
  return [...new Set(clubs)];
}

/**
 * Infer article category from headline
 */
function inferCategory(text) {
  const lowerText = text.toLowerCase();
  if (lowerText.match(/lesión|injury|injured|lesionado/)) return 'injury';
  if (lowerText.match(/renovación|renewal|contrato|extiende/)) return 'renewal';
  if (lowerText.match(/libre|free agent|agente libre/)) return 'free_agent';
  if (lowerText.match(/rumor|rumores|según/)) return 'rumor';
  if (lowerText.match(/fichaje|signed|contratado|fichado/)) return 'signing';
  return 'transfer';
}

/**
 * Main scraping function
 */
async function scrapeOutlets() {
  console.log(`[${new Date().toISOString()}] Starting daily news scraper...`);
  console.log(`Target outlets: ${CONFIG.outlets.map(o => o.name).join(', ')}`);
  
  const articles = [];
  const date = new Date().toISOString().split('T')[0];
  const startTime = Date.now();
  
  // Fetch from each outlet sequentially with better error handling
  for (const outlet of CONFIG.outlets) {
    try {
      console.log(`[${outlet.name}] Fetching...`);
      const html = await fetchContent(outlet.url);
      const headlines = extractHeadlines(html, outlet.name);
      
      // Filter for transfer-related content
      const transferHeadlines = headlines.filter(h => containsTransferKeyword(h.text));
      const selected = transferHeadlines.slice(0, CONFIG.maxArticlesPerOutlet);
      
      console.log(`[${outlet.name}] Found ${selected.length} transfer headlines (scanned ${headlines.length} total)`);
      
      // Process each headline
      selected.forEach((headline, idx) => {
        const clubs = extractClubs(headline.text);
        articles.push({
          date,
          timestamp: new Date().toISOString(),
          source: outlet.name,
          region: outlet.region,
          headline: headline.text,
          url: headline.url || outlet.url,
          clubs: clubs,
          category: inferCategory(headline.text),
          confidence: Math.min(0.95, 0.65 + (selected.length - idx) * 0.06),
          language: outlet.type,
        });
      });
    } catch (err) {
      console.error(`[${outlet.name}] Error: ${err.message}`);
    }
  }
  
  console.log(`\nTotal transfer articles extracted: ${articles.length}`);
  
  // Write to JSONL file
  if (articles.length > 0) {
    try {
      // Ensure directory exists
      if (!fs.existsSync(CONFIG.dataDir)) {
        fs.mkdirSync(CONFIG.dataDir, { recursive: true });
      }
      
      const stream = fs.createWriteStream(CONFIG.newsFile, { flags: 'a' });
      articles.forEach(article => {
        stream.write(JSON.stringify(article) + '\n');
      });
      
      stream.end();
      
      // Wait for stream to finish
      await new Promise((resolve, reject) => {
        stream.on('finish', resolve);
        stream.on('error', reject);
      });
      
      console.log(`✓ Appended ${articles.length} articles to news-feed.jsonl`);
    } catch (err) {
      console.error('Error writing to news file:', err.message);
    }
  }
  
  const duration = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`[${new Date().toISOString()}] Scraper complete (${duration}s).`);
  
  return {
    success: true,
    articlesFound: articles.length,
    outletsScraped: CONFIG.outlets.length,
    date,
    duration: `${duration}s`,
  };
}

// Run if called directly
if (require.main === module) {
  scrapeOutlets()
    .then(result => {
      console.log('\n✅ SCRAPER SUMMARY:');
      console.log(JSON.stringify(result, null, 2));
      process.exit(0);
    })
    .catch(err => {
      console.error('❌ Scraper error:', err.message);
      process.exit(1);
    });
}

module.exports = { scrapeOutlets };
