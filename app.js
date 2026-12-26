// Bitcoin Pool Intelligence - Load and display pool data
async function loadBitcoinPoolData() {
  try {
    const response = await fetch('./data/bitcoin-pools.json');
    if (!response.ok) throw new Error('Failed to load pool data');
    const data = await response.json();
    
    const statusEl = document.getElementById('poolStatus');
    const networkEl = document.getElementById('poolNetwork');
    const poolListEl = document.getElementById('poolList');
    
    if (!statusEl || !networkEl || !poolListEl) return;
    
    // Status
    statusEl.textContent = `Status: ${data.status || 'unknown'}`;
    if (data.generated_at_utc) {
      statusEl.textContent += ` · Last refresh: ${new Date(data.generated_at_utc).toLocaleString()}`;
    }
    
    // Network stats
    if (data.network && data.network.current_hashrate_hs) {
      const hashrate = data.network.current_hashrate_hs;
      const difficulty = data.network.current_difficulty;
      networkEl.innerHTML = `
        Network Hashrate: ${(hashrate / 1e18).toFixed(2)} EH/s · 
        Difficulty: ${difficulty ? (difficulty / 1e12).toFixed(2) + 'T' : 'N/A'}
      `;
    }
    
    // Pool list
    if (data.pools && data.pools.length > 0) {
      poolListEl.innerHTML = data.pools.map(pool => 
        `${pool.name}: ${(pool.share_fraction * 100).toFixed(2)}%`
      ).join(' · ');
    } else {
      poolListEl.textContent = 'No pool data available';
    }
    
  } catch (error) {
    console.error('Error loading Bitcoin pool data:', error);
    const statusEl = document.getElementById('poolStatus');
    if (statusEl) statusEl.textContent = 'Network and pool statistics only — not personal mining earnings or payouts.';
  }
}

// Load pool data when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadBitcoinPoolData);
} else {
  loadBitcoinPoolData();
}
