export interface GoldPrice {
  buy_1c: string
  buy_1l: string
  buy_5c: string
  buy_nhan1c: string
  buy_nutrang_75: string
  buy_nutrang_99: string
  buy_nutrang_9999: string
  datetime: string
  sell_1c: string
  sell_1l: string
  sell_5c: string
  sell_nhan1c: string
  sell_nutrang_75: string
  sell_nutrang_99: string
  sell_nutrang_9999: string
}

export interface GoldApiResponse {
  results: GoldPrice[]
}

const API_KEY = process.env.NEXT_PUBLIC_API_KEY_SJC
const API_URL = "https://api.vnappmob.com/api/v2/gold/sjc"

export async function getGoldPrices(): Promise<GoldPrice | null> {
  if (!API_KEY) {
    console.error("Missing NEXT_PUBLIC_API_KEY_SJC")
    return null
  }

  try {
    const res = await fetch(`${API_URL}?api_key=${API_KEY}`, {
      next: { revalidate: 300 }, // Revalidate every 5 minutes
    })

    if (!res.ok) {
      throw new Error(`Failed to fetch gold prices: ${res.statusText}`)
    }

    const data: GoldApiResponse = await res.json()
    
    if (data.results && data.results.length > 0) {
      return data.results[0]
    }
    
    return null
  } catch (error) {
    console.error("Error fetching gold prices:", error)
    return null
  }
}
