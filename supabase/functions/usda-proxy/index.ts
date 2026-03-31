import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const USDA_API_KEY = Deno.env.get("USDA_API_KEY")

serve(async (req) => {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  }

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors })
  }

  if (!USDA_API_KEY) {
    return new Response(JSON.stringify({ error: "USDA_API_KEY is not set" }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" },
    })
  }

  try {
    const { query, pageSize = 12 } = await req.json()
    if (!query || !String(query).trim()) {
      return new Response(JSON.stringify({ foods: [] }), {
        headers: { ...cors, "Content-Type": "application/json" },
      })
    }

    const url = new URL("https://api.nal.usda.gov/fdc/v1/foods/search")
    url.searchParams.set("query", String(query))
    url.searchParams.set("pageSize", String(pageSize))
    url.searchParams.set("api_key", USDA_API_KEY)

    const res = await fetch(url)
    const data = await res.json()

    if (!res.ok) {
      return new Response(JSON.stringify({ error: "USDA upstream error", details: data }), {
        status: 502,
        headers: { ...cors, "Content-Type": "application/json" },
      })
    }

    return new Response(JSON.stringify(data), {
      headers: { ...cors, "Content-Type": "application/json" },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: "Invalid request", details: String(error) }), {
      status: 400,
      headers: { ...cors, "Content-Type": "application/json" },
    })
  }
})
