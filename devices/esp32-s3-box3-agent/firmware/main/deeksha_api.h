/**
 * @file deeksha_api.h
 * @brief Deeksha Runtime API client for ESP32-S3-BOX-3.
 *
 * HTTP client that communicates with the Deeksha runtime server instead of
 * calling OpenAI/Claude APIs directly. This keeps API keys server-side
 * and routes all AI interactions through the runtime.
 *
 * ADAPTATION NOTES (from chatgpt_demo):
 * - chatgpt_demo calls OpenAI directly from the ESP32 using esp_http_client.
 *   We replace those calls with Deeksha runtime endpoints:
 *     POST /v1/agents/:id/turn/audio  (audio conversation turn)
 *     GET  /v1/agents/:id/heartbeat   (health check)
 * - The device authenticates with x-api-key header (the eart_ key from config).
 * - Audio is sent as raw PCM and TTS audio is returned as MP3.
 */

#ifndef deeksha_API_H
#define deeksha_API_H

#include <stdint.h>
#include <stddef.h>
#include "deeksha_config.h"

#ifdef __cplusplus
extern "C" {
#endif

// ── Response Structure ──────────────────────────────────────────────────

/**
 * Response from an audio conversation turn.
 * Contains the agent's text response and TTS audio data.
 */
typedef struct {
    char *text;           /**< Agent response text (malloc'd, caller frees) */
    uint8_t *audio_data;  /**< TTS audio data (malloc'd, caller frees) */
    size_t audio_len;     /**< Length of audio_data in bytes */
    char audio_format[8]; /**< Audio format: "mp3" or "opus" */
    int status_code;      /**< HTTP status code from runtime */
} deeksha_turn_response_t;

/**
 * Heartbeat response from runtime health check.
 */
typedef struct {
    bool healthy;         /**< True if runtime is reachable and agent is valid */
    int status_code;      /**< HTTP status code */
} deeksha_heartbeat_t;

// ── API Functions ───────────────────────────────────────────────────────

/**
 * Initialize the Deeksha API client.
 *
 * Sets up the esp_http_client with the runtime URL and API key from config.
 * Must be called after deeksha_load_config() and WiFi connection.
 *
 * ADAPTATION: replaces chatgpt_demo's OpenAI client init.
 *
 * @param config Pointer to loaded runtime config
 * @return 0 on success, -1 on error
 */
int deeksha_api_init(const deeksha_runtime_config_t *config);

/**
 * Send an audio conversation turn to the runtime.
 *
 * Sends recorded audio to POST /v1/agents/:id/turn/audio with:
 * - Content-Type: audio/wav
 * - x-api-key: <api_key>
 *
 * The runtime transcribes the audio (Whisper STT), processes it through
 * the agent's conversation pipeline, and returns text + TTS audio.
 *
 * ADAPTATION: replaces chatgpt_demo's direct OpenAI Whisper + ChatGPT calls.
 *
 * @param audio_data Raw PCM audio data from I2S microphone
 * @param audio_len  Length of audio data in bytes
 * @param response   Output: populated with response text and TTS audio
 * @return 0 on success, -1 on error
 */
int deeksha_api_audio_turn(const uint8_t *audio_data, size_t audio_len,
                         deeksha_turn_response_t *response);

/**
 * Send heartbeat to check runtime connectivity.
 *
 * Calls GET /v1/agents/:id/heartbeat. No authentication required.
 * Used during startup to verify the runtime is reachable before
 * entering the main conversation loop.
 *
 * @param result Output: populated with health status
 * @return 0 on success (even if unhealthy), -1 on network error
 */
int deeksha_api_heartbeat(deeksha_heartbeat_t *result);

/**
 * Free resources allocated in a turn response.
 * Safe to call with NULL fields.
 */
void deeksha_api_free_response(deeksha_turn_response_t *response);

/**
 * Clean up the API client. Call before shutdown.
 */
void deeksha_api_cleanup(void);

// ── Direct Claude API (no runtime required) ─────────────────────────────

/**
 * Initialize the Claude API client for direct calls.
 *
 * Stores the API key and system prompt in file-statics. Must be called
 * before deeksha_claude_chat(). Used in direct API mode where the device
 * calls Anthropic directly instead of going through the Deeksha runtime.
 *
 * @param api_key   Anthropic API key
 * @param system_prompt  System prompt for the agent personality
 * @return 0 on success, -1 on error
 */
int deeksha_claude_init(const char *api_key, const char *system_prompt);

/**
 * Send a text message to Claude Messages API and get a text response.
 *
 * POSTs to https://api.anthropic.com/v1/messages with the configured
 * API key and system prompt. Uses claude-haiku-4-5-20251001 for fast
 * voice responses.
 *
 * @param user_message  The user's transcribed speech text
 * @param response_text Output: malloc'd response string (caller frees)
 * @return 0 on success, -1 on error
 */
int deeksha_claude_chat(const char *user_message, char **response_text);

#ifdef __cplusplus
}
#endif

#endif /* deeksha_API_H */
