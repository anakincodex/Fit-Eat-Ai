import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://dactnmxoiskwmrzytnon.supabase.co"
const supabaseKey = "sb_publishable_tCGodxUB4lxO17Y7dMt9Gw_X0WQtPvj"

export const supabase = createClient(supabaseUrl, supabaseKey)
