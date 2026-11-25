import express from 'express';
import { SupabaseService } from '../services/supabaseService.js';
import { testSupabaseConnection } from '../config/supabaseClient.js';
import fs from 'fs';
import path from 'path';

const router = express.Router();

/**
 * GET /api/supabase/status
 * Get connection state and config info
 */
router.get('/status', async (req, res) => {
  try {
    const status = await SupabaseService.getStatus();
    res.json({
      success: true,
      ...status
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

/**
 * POST /api/supabase/test
 * Test connection with provided or existing credentials
 */
router.post('/test', async (req, res) => {
  try {
    const { supabaseUrl, supabaseKey } = req.body || {};
    const result = await testSupabaseConnection(supabaseUrl, supabaseKey);
    res.json({
      success: result.connected,
      ...result
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
});

/**
 * POST /api/supabase/sync
 * Sync products, orders, FAQs, and tickets from SupportX into Supabase
 */
router.post('/sync', async (req, res) => {
  try {
    const syncResult = await SupabaseService.syncLocalToSupabase();
    res.json({
      success: syncResult.success,
      message: 'SupportX data synchronization to Supabase completed!',
      data: syncResult.results
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

/**
 * POST /api/supabase/config
 * Save Supabase configuration to server/.env
 */
router.post('/config', async (req, res) => {
  try {
    const { supabaseUrl, supabaseAnonKey, supabaseServiceRoleKey } = req.body;

    if (!supabaseUrl || !supabaseAnonKey) {
      return res.status(400).json({
        success: false,
        message: 'SUPABASE_URL and SUPABASE_ANON_KEY are required.'
      });
    }

    const envPath = path.resolve('server/.env');
    let envContent = '';
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf-8');
    }

    // Update or append Supabase keys
    const updateOrAppend = (content, key, val) => {
      const regex = new RegExp(`^${key}=.*$`, 'm');
      if (regex.test(content)) {
        return content.replace(regex, `${key}=${val}`);
      } else {
        return `${content.trim()}\n${key}=${val}\n`;
      }
    };

    let updatedEnv = updateOrAppend(envContent, 'SUPABASE_URL', supabaseUrl.trim());
    updatedEnv = updateOrAppend(updatedEnv, 'SUPABASE_ANON_KEY', supabaseAnonKey.trim());
    if (supabaseServiceRoleKey) {
      updatedEnv = updateOrAppend(updatedEnv, 'SUPABASE_SERVICE_ROLE_KEY', supabaseServiceRoleKey.trim());
    }

    fs.writeFileSync(envPath, updatedEnv, 'utf-8');

    // Update process.env in-memory as well
    process.env.SUPABASE_URL = supabaseUrl.trim();
    process.env.SUPABASE_ANON_KEY = supabaseAnonKey.trim();
    if (supabaseServiceRoleKey) {
      process.env.SUPABASE_SERVICE_ROLE_KEY = supabaseServiceRoleKey.trim();
    }

    res.json({
      success: true,
      message: 'Supabase configuration saved successfully in server/.env!'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

export default router;
