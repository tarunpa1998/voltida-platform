import { supabaseSmartChargingAdapter } from "./supabaseAdapter";
import type { SmartChargingAdapter } from "./types";

// Directly use live Supabase database adapter for all API operations
export const smartChargingAdapter: SmartChargingAdapter = supabaseSmartChargingAdapter;
