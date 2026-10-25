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
    const dbPath = path.join(dataDir, 'storage.sqlite');
    if (!fs.existsSync(dbPath)) {
      console.log(`[Seed] Database file not found at ${dbPath}, skipping seeding for now.`);
      return;
    }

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

    // Verify OmniRoute has migrated the database before modifying it
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table'")
      .all()
      .map((r) => r.name);

    if (!tables.includes('api_keys') || !tables.includes('key_value')) {
      console.log('[Seed] Core tables (api_keys, key_value) not yet created by OmniRoute, skipping.');
      if (typeof db.close === 'function') db.close();
      return;
    }

    console.log('[Seed] Database ready. Inserting 107 Flagship Models and unified gateway records...');

    const customModelsList = FLAGSHIP_MODELS.map((modelId) => ({
      id: modelId,
      name: modelId,
      source: 'manual',
      apiFormat: 'chat-completions',
      supportedEndpoints: ['chat'],
      isFree: true,
    }));

    const now = new Date().toISOString();
    const unifiedKey =
      process.env.UNIFIED_API_KEY ||
      process.env.FREELLMAPI_KEY ||
      'freellmapi-c7bf396fcf0351dbba9546933a8881054c627e6f78875206';
    const freeLlmApiUrl =
      process.env.FREELLMAPI_URL || 'https://freellmapi-backup.onrender.com/v1';

    // 1. Seed customModels in key_value table
    const insertKV = db.prepare(`
      INSERT INTO key_value (namespace, key, value)
      VALUES (?, ?, ?)
      ON CONFLICT(namespace, key) DO UPDATE SET value = excluded.value
    `);
    insertKV.run('customModels', 'freellmapi', JSON.stringify(customModelsList));
    insertKV.run('customModels', 'custom', JSON.stringify(customModelsList));
    insertKV.run('customModels', 'node-freellmapi', JSON.stringify(customModelsList));

    // 2. If provider_nodes table exists, register FreeLLMAPI compatible node
    if (tables.includes('provider_nodes')) {
      const insertNode = db.prepare(`
        INSERT INTO provider_nodes (
          id, type, name, prefix, api_type, base_url, chat_path, models_path, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          base_url = excluded.base_url,
          chat_path = excluded.chat_path,
          updated_at = excluded.updated_at
      `);
      insertNode.run(
        'node-freellmapi',
        'openai-compatible',
        'FreeLLMAPI Primary Gateway',
        'freellmapi',
        'openai-compatible',
        freeLlmApiUrl,
        '/chat/completions',
        '/models',
        now,
        now
      );
    }

    // 3. If provider_connections table exists, register FreeLLMAPI connection
    if (tables.includes('provider_connections')) {
      const insertConn = db.prepare(`
        INSERT INTO provider_connections (
          id, provider, auth_type, name, priority, is_active,
          api_key, provider_specific_data, display_name, default_model,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          provider = excluded.provider,
          api_key = excluded.api_key,
          provider_specific_data = excluded.provider_specific_data,
          display_name = excluded.display_name,
          default_model = excluded.default_model,
          is_active = 1,
          updated_at = excluded.updated_at
      `);

      insertConn.run(
        'conn-freellmapi',
        'node-freellmapi',
        'api_key',
        'FreeLLMAPI Primary Gateway',
        100,
        1,
        unifiedKey,
        JSON.stringify({ baseUrl: freeLlmApiUrl }),
        'FreeLLMAPI Flagship Hub',
        'claude-opus-5.5',
        now,
        now
      );
    }

    // 4. Seed master unified API key in api_keys table
    try {
      const insertApiKey = db.prepare(`
        INSERT INTO api_keys (id, name, key, model_access_mode, allowed_models, no_log, created_at)
        VALUES (?, ?, ?, 'all', '[]', 0, ?)
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          key = excluded.key,
          model_access_mode = 'all',
          allowed_models = '[]'
      `);
      insertApiKey.run('key-unified', 'OmniRoute Master Key', unifiedKey, now);
    } catch {
      // Fallback if schema variant differs
      const insertBasicKey = db.prepare(`
        INSERT INTO api_keys (id, name, key, created_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET key = excluded.key
      `);
      insertBasicKey.run('key-unified', 'OmniRoute Master Key', unifiedKey, now);
    }

    console.log(`[Seed] Successfully registered all 107 Flagship Models into OmniRoute!`);
    if (typeof db.close === 'function') db.close();
  } catch (err) {
    console.warn('[Seed] Non-fatal seeding notice:', err.message);
  }
}

seedDatabase().catch((e) => console.warn('[Seed] Non-fatal notice:', e.message));
