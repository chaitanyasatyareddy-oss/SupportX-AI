import { createClient } from '@supabase/supabase-js';
import { config } from './env.js';

let supabaseInstance = null;
let supabaseAdminInstance = null;

/**
 * Check if Supabase credentials are configured in environment
 */
export const isSupabaseConfigured = () => {
  return Boolean(config.SUPABASE_URL && (config.SUPABASE_ANON_KEY || config.SUPABASE_SERVICE_ROLE_KEY));
};

/**
 * Returns the public / anon Supabase client
 */
export const getSupabaseClient = () => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!supabaseInstance) {
    const key = config.SUPABASE_ANON_KEY || config.SUPABASE_SERVICE_ROLE_KEY;
    supabaseInstance = createClient(config.SUPABASE_URL, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: true
      }
    });
  }

  return supabaseInstance;
};

/**
 * Returns the elevated service-role Supabase client for admin operations
 */
export const getSupabaseAdminClient = () => {
  if (!config.SUPABASE_URL || !config.SUPABASE_SERVICE_ROLE_KEY) {
    return getSupabaseClient();
  }

  if (!supabaseAdminInstance) {
    supabaseAdminInstance = createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });
  }

  return supabaseAdminInstance;
};

/**
 * Test connectivity with Supabase project
 */
export const testSupabaseConnection = async (customUrl, customKey) => {
  const url = customUrl || config.SUPABASE_URL;
  const key = customKey || config.SUPABASE_SERVICE_ROLE_KEY || config.SUPABASE_ANON_KEY;

  if (!url || !key) {
    return {
      connected: false,
      configured: false,
      message: 'Supabase URL or API Key is missing. Please add SUPABASE_URL and SUPABASE_ANON_KEY to your environment.'
    };
  }

  try {
    const tempClient = createClient(url, key, { auth: { persistSession: false } });
    
    // Attempt lightweight ping by querying public schema or auth
    const { data, error } = await tempClient.from('products').select('count', { count: 'exact', head: true });
    
    if (error && error.code !== 'PGRST116' && error.code !== '42P01') {
      // If error is other than relation doesn't exist yet, inspect error
      return {
        connected: true,
        configured: true,
        tablesInitialized: false,
        message: `Connected to Supabase project (${url}), but tables not created yet. Run supabase_schema.sql in the Supabase SQL Editor. Error code: ${error.code || error.message}`
      };
    }

    const tablesInitialized = !error || error.code !== '42P01';

    return {
      connected: true,
      configured: true,
      tablesInitialized,
      url,
      message: tablesInitialized 
        ? 'Successfully connected to Supabase and verified database tables!'
        : 'Successfully authenticated with Supabase! Database tables need to be created using supabase_schema.sql.'
    };
  } catch (err) {
    return {
      connected: false,
      configured: true,
      url,
      message: `Connection failed: ${err.message}`
    };
  }
};
