import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const CLIENT_ID     = Deno.env.get("FATSECRET_CLIENT_ID")!
const CLIENT_SECRET = Deno.env.get("FATSECRET_CLIENT_SECRET")!

async function getToken() {
  const res = await fetch("https://oauth.fatsecret.com/connect/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=client_credentials&client_id=${CLIENT_ID}&client_secret=${CLIENT_SECRET}&scope=basic`,
  })
  const data = await res.json()
  return data.access_token
}

serve(async (req) => {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, content-type",
  }
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors })

  const { query } = await req.json()
  const token = await getToken()

  const res = await fetch(
    `https://platform.fatsecret.com/rest/server.api?method=foods.search&search_expression=${encodeURIComponent(query)}&format=json&max_results=12`,
    { headers: { Authorization: `Bearer ${token}` } }
  )
  const data = await res.json()
  return new Response(JSON.stringify(data), {
    headers: { ...cors, "Content-Type": "application/json" },
  })
})