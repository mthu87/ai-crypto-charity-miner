#!/usr/bin/env python3
"""
Fetch Bitcoin mining pool statistics from Mempool.space and save to JSON.
Uses only Python standard library - no external dependencies.
"""

import urllib.request
import json
import datetime
import pathlib
import sys

POOLS_URL = "https://mempool.space/api/v1/mining/hashrate/pools/1m"
NETWORK_URL = "https://mempool.space/api/v1/mining/hashrate/1w"
USER_AGENT = "ai-crypto-charity-miner/1.0 (data refresh bot)"
TIMEOUT_SECONDS = 20

def fetch_json(url):
    """Fetch JSON from URL with timeout and user-agent."""
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=TIMEOUT_SECONDS) as response:
        return json.loads(response.read().decode("utf-8"))

def main():
    """Main function to fetch and save Bitcoin pool data."""
    result = {
        "schema_version": 1,
        "asset": "BTC",
        "generated_at_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "source": {
            "name": "Mempool.space",
            "pools_url": POOLS_URL,
            "network_url": NETWORK_URL
        },
        "status": "unavailable",
        "error": None,
        "network": {},
        "pools": []
    }
    
    try:
        # Fetch pool data
        pools_data = fetch_json(POOLS_URL)
        
        # Find latest timestamp group
        if pools_data and len(pools_data) > 0:
            latest_timestamp = pools_data[0]["timestamp"]
            latest_pools = [p for p in pools_data if p["timestamp"] == latest_timestamp]
            
            # Sort by share descending and take top 12
            latest_pools.sort(key=lambda x: x.get("share", 0), reverse=True)
            top_pools = latest_pools[:12]
            
            # Format pool entries
            result["pools"] = [
                {
                    "name": pool.get("poolName", "Unknown"),
                    "avg_hashrate_hs": pool.get("avgHashrate"),
                    "share_fraction": pool.get("share"),
                    "sample_timestamp_utc": datetime.datetime.fromtimestamp(
                        pool["timestamp"], 
                        tz=datetime.timezone.utc
                    ).isoformat()
                }
                for pool in top_pools
            ]
        
        # Fetch network data
        network_data = fetch_json(NETWORK_URL)
        
        if network_data:
            result["network"] = {
                "current_hashrate_hs": network_data.get("currentHashrate"),
                "current_difficulty": network_data.get("currentDifficulty")
            }
        
        # Mark as live if both calls succeeded
        result["status"] = "live"
        
    except Exception as e:
        result["status"] = "unavailable"
        result["error"] = str(e)
        print(f"Error fetching data: {e}", file=sys.stderr)
    
    # Ensure output directory exists
    output_dir = pathlib.Path("data")
    output_dir.mkdir(exist_ok=True)
    
    # Write JSON output
    output_file = output_dir / "bitcoin-pools.json"
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2, ensure_ascii=False)
    
    print(f"Successfully wrote {output_file}")

if __name__ == "__main__":
    main()
