import fs from 'node:fs';
import path from 'node:path';

const FLAGSHIP_MODELS = [
  'gemini-3.5-transcribe-live',
  'gemini-3.8-flash',
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-live-extended-thinking',
  'gemini-4-argon',
  'gemini-omni-flash-preview',
  'tts-gemini-3-1-flash',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.7-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
  'gemini-3.1-pro',
  'claude-fable-5.1',
  'claude-haiku-4.5-20251001-r',
  'claude-haiku-5.5',
  'claude-opus-5',
  'claude-opus-5.5',
  'claude-opus-5.5-fast',
  'claude-sonnet-5.5',
  'claude-fable-5',
  'claude-opus-4.8-fast',
  'claude-opus-4.8',
  'claude-opus-4.7',
  'claude-opus-4.6',
  'claude-sonnet-5',
  'claude-sonnet-4.6',
  'claude-haiku-4.5',
  'claude-opus-4.5',
  'claude-sonnet-4.5',
  'claude-opus-5-fast',
  'claude-mythos-preview',
  'gpt-5.1-codex',
  'gpt-5.1-codex-max',
  'gpt-5.1-codex-mini',
  'gpt-5.1-thinking-fast',
  'gpt-5.3-codex-fast',
  'gpt-5.4-mini-fast',
  'gpt-5.5-fast',
  'gpt-5.6-luna-fast',
  'gpt-5.6-sol-fast',
  'gpt-6-astra',
  'gpt-5.6-terra-fast',
  'gpt-5.6-sol-pro',
  'gpt-6-astra-fast',
  'gpt-6-luna',
  'gpt-6-luna-decisions',
  'gpt-6-luna-fast',
  'gpt-6-luna-pro',
  'gpt-6-sol',
  'gpt-6-sol-fast',
  'gpt-6.1-sol',
  'gpt-6.1-sol-fast',
  'gpt-realtime-whisper',
  'gpt-realtime-mini',
  'gpt-5.6-sol',
  'gpt-5.6-terra',
  'gpt-5.6-luna',
  'gpt-5.5',
  'gpt-5.4',
  'gpt-5.5-pro',
  'grok-4.20-multi-agent',
  'grok-4.20-beta',
  'grok-4.20-multi-agent-beta',
  'grok-4.20-non-reasoning',
  'grok-4.20-reasoning',
  'grok-4.3',
  'grok-4.6',
  'grok-4.7',
  'grok-build-0.1',
  'grok-code-fast-1',
  'grok-imagine-image-2.0',
  'grok-imagine-quality',
  'grok-imagine-video-1.5',
  'grok-imagine-video',
  'grok-stt',
  'grok-tts',
  'grok-voice-3.0',
  'grok-voice-think-fast-2.0',
  'grok-imagine-image',
  'grok-4.5',
  'glm-4.7-flashx',
  'glm-5-turbo',
  'glm-5.3-flashx',
  'glm-5.2',
  'glm-5',
  'glm-5.1',
  'glm-5.3-fast',
  'glm-5.3',
  'kimi-k2.7-code-highspeed',
  'kimi-k3-fast',
  'kimi-k3.1-pro',
  'kimi-k3.1-pro-highspeed',
  'kimi-k3',
  'nano-banana',
  'nano-banana-pro',
  'nano-banana-2',
  'veo-3.1-fast-generate-001',
  'veo-3.1-generate-001',
  'veo-3.1-lite-generate-001',
  'minimax-m2.7',
  'elevenlabs-scribe-v2',
  'voxtral-mini-tts-3',
  'qwen3.8-max',
  'qwen3.8-omni-flash',
  'deepseek-v4-pro',
  'deepseek-v4-flash',
];

export async function seedDatabase() {
  try {
    const dataDir = process.env.DATA_DIR || '/app/data';
    if (!fs.existsSync(dataDir)) {
      try {
        fs.mkdirSync(dataDir, { recursive: true });
      } catch (err) {
        console.warn(`[Seed] Cannot create ${dataDir}, continuing:`, err.message);
      }
    }

    const dbPath = path.join(dataDir, 'storage.sqlite');
    console.log(`[Seed] Checking database at ${dbPath}...`);

    let Database;
    try {
      const betterSqlite = await import('better-sqlite3');
      Database = betterSqlite.default || betterSqlite;
    } catch {
      try {
        const nodeSqlite = await import('node:sqlite');
        Database = nodeSqlite.DatabaseSync;
      } catch (e) {
        console.warn('[Seed] Could not load SQLite library:', e.message);
        return;
      }
    }

    const db = new Database(dbPath);

    // Ensure core tables exist
    db.exec(`
      CREATE TABLE IF NOT EXISTS key_value (
        namespace TEXT NOT NULL,
        key TEXT NOT NULL,
        value TEXT NOT NULL,
        PRIMARY KEY (namespace, key)
      );

      CREATE TABLE IF NOT EXISTS provider_connections (
        id TEXT PRIMARY KEY,
        provider TEXT NOT NULL,
        auth_type TEXT,
        name TEXT,
        email TEXT,
        priority INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        access_token TEXT,
        refresh_token TEXT,
        expires_at TEXT,
        token_expires_at TEXT,
        scope TEXT,
        project_id TEXT,
        test_status TEXT,
        error_code TEXT,
        last_error TEXT,
        last_error_at TEXT,
        last_error_type TEXT,
        last_error_source TEXT,
        backoff_level INTEGER DEFAULT 0,
        rate_limited_until TEXT,
        health_check_interval INTEGER,
        last_health_check_at TEXT,
        last_tested TEXT,
        api_key TEXT,
        id_token TEXT,
        provider_specific_data TEXT,
        expires_in INTEGER,
        display_name TEXT,
        global_priority INTEGER,
        default_model TEXT,
        token_type TEXT,
        consecutive_use_count INTEGER DEFAULT 0,
        rate_limit_protection INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS api_keys (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        key TEXT NOT NULL UNIQUE,
        machine_id TEXT,
        created_at TEXT NOT NULL
      );
    `);

    // Prepare custom models payload
    const customModelsList = FLAGSHIP_MODELS.map((modelId) => ({
      id: modelId,
      name: modelId,
      source: 'manual',
      apiFormat: 'chat-completions',
      supportedEndpoints: ['chat'],
      isFree: true,
    }));

    const now = new Date().toISOString();

    // 1. Seed customModels in key_value
    const insertKV = db.prepare(`
      INSERT INTO key_value (namespace, key, value)
      VALUES (?, ?, ?)
      ON CONFLICT(namespace, key) DO UPDATE SET value = excluded.value
    `);
    insertKV.run('customModels', 'freellmapi', JSON.stringify(customModelsList));
    insertKV.run('customModels', 'custom', JSON.stringify(customModelsList));

    // 2. Seed FreeLLMAPI provider connection
    const insertConn = db.prepare(`
      INSERT INTO provider_connections (
        id, provider, auth_type, name, priority, is_active,
        api_key, provider_specific_data, display_name,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        provider = excluded.provider,
        api_key = excluded.api_key,
        provider_specific_data = excluded.provider_specific_data,
        is_active = 1,
        updated_at = excluded.updated_at
    `);

    const unifiedKey =
      process.env.UNIFIED_API_KEY ||
      process.env.FREELLMAPI_KEY ||
      'freellmapi-c7bf396fcf0351dbba9546933a8881054c627e6f78875206';
    const freeLlmApiUrl =
      process.env.FREELLMAPI_URL || 'https://freellmapi-backup.onrender.com/v1';

    insertConn.run(
      'conn-freellmapi',
      'openai-compatible',
      'api_key',
      'FreeLLMAPI Primary Gateway',
      100,
      1,
      unifiedKey,
      JSON.stringify({ baseUrl: freeLlmApiUrl }),
      'FreeLLMAPI Flagship Hub',
      now,
      now
    );

    // 3. Seed unified API key
    const insertApiKey = db.prepare(`
      INSERT INTO api_keys (id, name, key, created_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET key = excluded.key
    `);
    insertApiKey.run('key-unified', 'OmniRoute Master Key', unifiedKey, now);

    console.log(`[Seed] Successfully seeded 107 Flagship Models into OmniRoute SQLite DB.`);
    if (typeof db.close === 'function') db.close();
  } catch (err) {
    console.warn('[Seed] Non-fatal seeding warning:', err.message);
  }
}

seedDatabase().catch((e) => console.warn('[Seed] Non-fatal catch:', e.message));
