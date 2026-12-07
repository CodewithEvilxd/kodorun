package dev.kodorun.pocket.data

import dev.kodorun.pocket.Graph
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID

/**
 * Unified AI agent provider registry, OpenCode auth plugin manager, and multi-account credential vault.
 * Enables users to connect & switch between multiple consumer subscriptions (ChatGPT Plus/Pro,
 * Gemini Pro/Ultra via Antigravity or Gemini Auth, Claude Pro/Max, GitHub Copilot, OpenCode Zen/Go)
 * or direct API keys right inside ~/.local/share/opencode/auth.json & ~/.config/opencode/opencode.jsonc.
 */
object AgentAccounts {
    @Serializable
    data class SavedAccount(
        val uid: String = UUID.randomUUID().toString(),
        val providerId: String,
        val displayProvider: String,
        val label: String,
        val tier: String = "API",
        val authJson: String,
        val pluginSpec: String? = null,
        val addedAt: Long = System.currentTimeMillis(),
    )

    data class FlagshipAgent(
        val id: String,
        val providerId: String,
        val name: String,
        val subtitle: String,
        val badge: String,
        val authTags: List<String>,
        val iconId: String,
        val accentHex: Long,
        val pluginSpec: String? = null,
        val keyUrl: String? = null,
        val keyHint: String? = null,
        val defaultTier: String = "Pro",
    )

    val flagship: List<FlagshipAgent> = listOf(
        FlagshipAgent(
            id = "openai",
            providerId = "openai",
            name = "OpenAI · ChatGPT",
            subtitle = "ChatGPT Go ($8/₹399), Plus & Pro (Codex OAuth) or OpenAI API key",
            badge = "Go · Plus · Pro",
            authTags = listOf("Browser OAuth", "Device Code", "API Key"),
            iconId = "openai",
            accentHex = 0xFF10A37F,
            keyUrl = "https://platform.openai.com/api-keys",
            keyHint = "sk-...",
            defaultTier = "ChatGPT Go",
        ),
        FlagshipAgent(
            id = "google",
            providerId = "google",
            name = "Google Gemini",
            subtitle = "Google AI Studio API key (all plans) or Workspace Code Assist OAuth",
            badge = "AI Studio · OAuth",
            authTags = listOf("Key", "Workspace"),
            iconId = "gemini",
            accentHex = 0xFF4285F4,
            pluginSpec = "opencode-gemini-auth@1.4.15",
            keyUrl = "https://aistudio.google.com/apikey",
            keyHint = "AIza...",
            defaultTier = "AI Studio",
        ),
        FlagshipAgent(
            id = "antigravity",
            providerId = "google",
            name = "Google Antigravity",
            subtitle = "Personal or Pro Google sign-in for Gemini 3 & Antigravity Claude models",
            badge = "Google OAuth",
            authTags = listOf("Multi-Account"),
            iconId = "antigravity",
            accentHex = 0xFF0055FF,
            pluginSpec = "opencode-antigravity-auth@1.6.0",
            defaultTier = "Antigravity",
        ),
        FlagshipAgent(
            id = "anthropic",
            providerId = "anthropic",
            name = "Anthropic Claude",
            subtitle = "Claude Pro / Max OAuth login or Anthropic Sonnet / Opus API key",
            badge = "Pro · Max · API",
            authTags = listOf("OAuth", "API Key"),
            iconId = "anthropic",
            accentHex = 0xFFD97757,
            pluginSpec = "opencode-anthropic-auth@0.0.13",
            keyUrl = "https://console.anthropic.com/settings/keys",
            keyHint = "sk-ant-...",
            defaultTier = "Claude Pro",
        ),
        FlagshipAgent(
            id = "github-copilot",
            providerId = "github-copilot",
            name = "GitHub Copilot",
            subtitle = "1-tap GitHub Device Code login for Free, Pro & Business seats",
            badge = "Free / Pro",
            authTags = listOf("Device OAuth"),
            iconId = "github-copilot",
            accentHex = 0xFF6E40C9,
            defaultTier = "Copilot",
        ),
        FlagshipAgent(
            id = "opencode-go",
            providerId = "opencode-go",
            name = "OpenCode Zen & Go",
            subtitle = "Built-in KodoPocket free tier + OpenCode Console subscription",
            badge = "Free / Go",
            authTags = listOf("Browser Sign-in", "API Key"),
            iconId = "opencode",
            accentHex = 0xFF0055FF,
            keyUrl = "https://opencode.ai/console",
            keyHint = "sk-...",
            defaultTier = "Go / Zen",
        ),
    )

    val quickChips: List<FlagshipAgent> get() = flagship

    private val json = Json { ignoreUnknownKeys = true }
    private val authFile: File get() = Graph.paths.host("/root/.local/share/opencode/auth.json")
    private val configFile: File get() = Graph.paths.host("/root/.config/opencode/opencode.jsonc")

    fun savedAccounts(): List<SavedAccount> = runCatching {
        json.decodeFromString<List<SavedAccount>>(Graph.prefs.savedAccountsJson)
    }.getOrDefault(emptyList())

    private fun writeAccounts(list: List<SavedAccount>) {
        Graph.prefs.savedAccountsJson = json.encodeToString(list)
    }

    /** Returns raw JSON object strings from ~/.local/share/opencode/auth.json keyed by providerId. */
    fun liveAuthEntries(): Map<String, JSONObject> = runCatching {
        if (!authFile.isFile) return emptyMap()
        val root = JSONObject(authFile.readText())
        buildMap {
            root.keys().forEach { key ->
                root.optJSONObject(key)?.let { put(key, it) }
            }
        }
    }.getOrDefault(emptyMap())

    /** Stable identity string for a credential JSON so OAuth token refreshes update the same profile instead of duplicating rows. */
    fun credentialIdentity(rawJson: String): String {
        val obj = runCatching { json.parseToJsonElement(rawJson) as? JsonObject }.getOrNull()
        if (obj == null) return rawJson.trim()
        fun str(k: String) = (obj[k] as? JsonPrimitive)?.content?.takeIf { it.isNotBlank() }
        str("accountId")?.let { return "oauth:acct:$it" }
        str("email")?.let { return "oauth:email:$it" }
        str("refresh")?.let { return "oauth:refresh:$it" }
        str("key")?.let { return "api:$it" }
        return rawJson.trim()
    }

    fun isSameCredential(aJson: String, bJson: String): Boolean =
        credentialIdentity(aJson) == credentialIdentity(bJson)

    /** Captures the active auth credential for [providerId] into the multi-account vault. */
    fun recordActiveCredential(
        providerId: String,
        displayProvider: String,
        label: String,
        tier: String,
        pluginSpec: String? = null,
    ) {
        runCatching {
            val live = liveAuthEntries()[providerId] ?: return
            val raw = live.toString()
            val cleanTier = tier.ifBlank { "API" }
            val stripped = label.trim()
                .removePrefix("$displayProvider · ")
                .removePrefix("${shortEngineName(providerId)} · ")
                .trim()
            val cleanLabel = stripped.ifBlank { cleanTier }
            val current = savedAccounts().toMutableList()
            val idx = current.indexOfFirst {
                it.providerId == providerId && (isSameCredential(it.authJson, raw) || it.label.equals(cleanLabel, true))
            }
            val item = SavedAccount(
                uid = if (idx >= 0) current[idx].uid else UUID.randomUUID().toString(),
                providerId = providerId,
                displayProvider = shortEngineName(providerId),
                label = cleanLabel,
                tier = cleanTier,
                authJson = raw,
                pluginSpec = pluginSpec,
            )
            if (idx >= 0) current[idx] = item else current.add(0, item)
            writeAccounts(current)
            Vault.save()
        }
    }

    /** Ensures all currently signed-in OpenCode credentials appear in the vault and refreshes tokens in place. */
    fun syncFromLiveAuth() {
        runCatching {
            val live = liveAuthEntries()
            val rawList = savedAccounts()
            // Deduplicate identical credentials keeping custom-labeled / newer entries first
            val current = rawList
                .distinctBy { "${it.providerId}:${credentialIdentity(it.authJson)}" }
                .toMutableList()
            var changed = current.size != rawList.size
            for ((pid, obj) in live) {
                val raw = obj.toString()
                val sameIdx = current.indexOfFirst { it.providerId == pid && isSameCredential(it.authJson, raw) }
                if (sameIdx >= 0) {
                    if (current[sameIdx].authJson != raw) {
                        current[sameIdx] = current[sameIdx].copy(authJson = raw)
                        changed = true
                    }
                    continue
                }
                val authType = obj.optString("type").lowercase()
                val tier = when {
                    authType == "oauth" && pid == "openai" -> "ChatGPT Go / Plus"
                    authType == "oauth" && pid == "github-copilot" -> "Copilot OAuth"
                    authType == "oauth" && pid == "google" -> "Google OAuth"
                    authType == "oauth" && pid == "anthropic" -> "Claude Max/Pro"
                    authType == "oauth" -> "OAuth"
                    else -> "API Key"
                }
                // If an OpenAI OAuth token rotated its refresh token without accountId change, update the generic entry cleanly
                val rotatedIdx = if (authType == "oauth") {
                    current.indexOfFirst { it.providerId == pid && it.label == tier }
                } else -1
                if (rotatedIdx >= 0) {
                    current[rotatedIdx] = current[rotatedIdx].copy(authJson = raw)
                    changed = true
                } else {
                    val display = shortEngineName(pid)
                    current.add(
                        SavedAccount(
                            providerId = pid,
                            displayProvider = display,
                            label = tier,
                            tier = tier,
                            authJson = raw,
                        ),
                    )
                    changed = true
                }
            }
            if (changed) writeAccounts(current)
        }
        // Remove unauthenticated provider.google.models left behind before sign-in so OpenCode
        // doesn't advertise Google as connected or auto-select Nano Banana before OAuth succeeds.
        val live = liveAuthEntries()
        if (!live.containsKey("google") && hasUnauthenticatedGoogleConfig()) {
            cleanUnauthenticatedGoogleConfig()
        }
    }

    /** Switches the active credential for an account's provider and refreshes OpenCode's catalog. */
    suspend fun activateAccount(account: SavedAccount): Boolean = runCatching {
        account.pluginSpec?.let { spec ->
            if (!isPluginEnabled(spec)) enablePlugin(spec, waitForProvider = account.providerId)
        }
        val f = authFile
        f.parentFile?.mkdirs()
        val root = if (f.isFile) runCatching { JSONObject(f.readText()) }.getOrElse { JSONObject() } else JSONObject()
        root.put(account.providerId, JSONObject(account.authJson))
        f.writeText(root.toString(2))
        if (account.pluginSpec?.startsWith("opencode-antigravity-auth") == true) {
            seedAntigravityModels()
        }
        runCatching { Graph.api.disposeAll() }
        if (account.providerId == "github-copilot") {
            runCatching { FreeModels.enableCopilot(select = false) }
        }
        Graph.catalog.refresh()
        Graph.catalog.selectBestFor(account.providerId)
        Graph.prefs.signedIn = if (account.tier.contains("API", true)) "key" else "oauth"
        Vault.save()
        true
    }.getOrDefault(false)

    /** True only when the flagship engine actually holds credentials in auth.json / Copilot runtime. */
    fun hasFlagshipCredentials(
        flagshipId: String,
        connectedIds: Set<String>,
        liveAuth: Map<String, JSONObject> = liveAuthEntries(),
    ): Boolean = when (flagshipId) {
        "openai" -> liveAuth.containsKey("openai")
        "google" -> liveAuth.containsKey("google") && !isPluginEnabled("opencode-antigravity-auth")
        "antigravity" -> liveAuth.containsKey("google") && isPluginEnabled("opencode-antigravity-auth")
        "anthropic" -> liveAuth.containsKey("anthropic")
        "github-copilot" -> liveAuth.containsKey("github-copilot") || "copilot-chat" in connectedIds
        "opencode-go" -> liveAuth.containsKey("opencode-go") || liveAuth.containsKey("opencode")
        else -> flagshipId in liveAuth || flagshipId in connectedIds
    }

    fun removeSavedAccount(uid: String) {
        writeAccounts(savedAccounts().filterNot { it.uid == uid })
    }

    private val googleOAuthPlugins = setOf("opencode-antigravity-auth", "opencode-gemini-auth")

    /** Antigravity 1.6.0 requires model definitions under provider.google.models in opencode config. */
    private fun antigravityGoogleProviderPatch(): JsonObject = buildJsonObject {
        put("google", buildJsonObject {
            put("models", buildJsonObject {
                put("antigravity-gemini-3-pro", buildJsonObject {
                    put("name", "Gemini 3 Pro (Antigravity)")
                    put("limit", buildJsonObject { put("context", 1048576); put("output", 65535) })
                })
                put("antigravity-gemini-3.1-pro", buildJsonObject {
                    put("name", "Gemini 3.1 Pro (Antigravity)")
                    put("limit", buildJsonObject { put("context", 1048576); put("output", 65535) })
                })
                put("antigravity-gemini-3-flash", buildJsonObject {
                    put("name", "Gemini 3 Flash (Antigravity)")
                    put("limit", buildJsonObject { put("context", 1048576); put("output", 65536) })
                })
                put("antigravity-claude-sonnet-4-6", buildJsonObject {
                    put("name", "Claude Sonnet 4.6 (Antigravity)")
                    put("limit", buildJsonObject { put("context", 200000); put("output", 64000) })
                })
                put("antigravity-claude-opus-4-6-thinking", buildJsonObject {
                    put("name", "Claude Opus 4.6 Thinking (Antigravity)")
                    put("limit", buildJsonObject { put("context", 200000); put("output", 64000) })
                })
            })
        })
    }

    /** Seeds Antigravity Gemini 3 & Claude 4.6 model definitions into OpenCode AFTER OAuth succeeds. */
    suspend fun seedAntigravityModels(): Result<Unit> = runCatching {
        Graph.api.patchGlobalConfig(buildJsonObject {
            put("provider", antigravityGoogleProviderPatch())
        })
        runCatching { Graph.api.disposeAll() }
        Vault.save()
    }

    private fun hasUnauthenticatedGoogleConfig(): Boolean = runCatching {
        if (!configFile.isFile) return false
        val root = JSONObject(configFile.readText())
        val google = root.optJSONObject("provider")?.optJSONObject("google") ?: return false
        google.optJSONObject("models")?.length()?.let { it > 0 } == true
    }.getOrDefault(false)

    private fun cleanUnauthenticatedGoogleConfig() {
        runCatching {
            if (configFile.isFile) {
                val root = JSONObject(configFile.readText())
                val prov = root.optJSONObject("provider")
                if (prov != null && prov.has("google")) {
                    prov.remove("google")
                    configFile.writeText(root.toString(2))
                    Vault.save()
                    Graph.scope.launch {
                        runCatching { Graph.api.disposeAll() }
                        runCatching { Graph.catalog.refresh() }
                    }
                }
            }
        }
    }

    /** Configures an optional Google Cloud Project ID for Workspace/Enterprise Gemini Code Assist. */
    suspend fun setGoogleProjectId(projectId: String): Result<Unit> = runCatching {
        val clean = projectId.trim()
        if (clean.isBlank()) return@runCatching
        Graph.api.patchGlobalConfig(buildJsonObject {
            put("provider", buildJsonObject {
                put("google", buildJsonObject {
                    put("options", buildJsonObject { put("projectId", clean) })
                })
            })
        })
        runCatching { Graph.api.disposeAll() }
    }

    /** Reads configured OpenCode plugins ("plugin" / "plugins") from opencode.jsonc. */
    fun enabledPlugins(): List<String> = runCatching {
        if (!configFile.isFile) return emptyList()
        val obj = JSONObject(configFile.readText())
        val arr = obj.optJSONArray("plugin") ?: obj.optJSONArray("plugins") ?: return emptyList()
        (0 until arr.length()).mapNotNull { arr.optString(it).takeIf { s -> s.isNotBlank() } }
    }.getOrDefault(emptyList())

    fun isPluginEnabled(spec: String): Boolean {
        val pkgName = spec.substringBeforeLast('@').ifBlank { spec }
        return enabledPlugins().any { it == spec || (spec == pkgName && it.substringBeforeLast('@') == pkgName) }
    }

    /**
     * Enables a v1-compatible OpenCode auth plugin (e.g. opencode-antigravity-auth@1.6.0,
     * opencode-anthropic-auth@0.0.13) via global config patch + instance dispose, kicking off
     * plugin installation immediately so /provider/auth exposes its OAuth methods.
     */
    suspend fun enablePlugin(spec: String, waitForProvider: String? = null): Result<Unit> = runCatching {
        val current = enabledPlugins()
        val pkgName = spec.substringBeforeLast('@').ifBlank { spec }
        val conflictPkgs = if (pkgName in googleOAuthPlugins) googleOAuthPlugins else setOf(pkgName)
        val next = (current.filterNot { it.substringBeforeLast('@') in conflictPkgs } + spec).distinct()
        val patch = buildJsonObject {
            put("plugin", JsonArray(next.map { JsonPrimitive(it) }))
        }
        Graph.api.patchGlobalConfig(patch)
        runCatching { Graph.api.disposeAll() }
        Vault.save()
        if (waitForProvider != null) {
            // First call kicks off Instance bootstrap & npm plugin install if not yet cached.
            runCatching { Graph.api.providerAuthMethods() }.getOrNull()?.let { map ->
                val initial = map[waitForProvider]
                if (!initial.isNullOrEmpty() && initial.any { it.type == "oauth" }) return@runCatching
            }
            repeat(45) {
                delay(1200)
                val methods = runCatching { Graph.api.providerAuthMethods()[waitForProvider] }.getOrNull()
                if (!methods.isNullOrEmpty() && methods.any { it.type == "oauth" }) return@runCatching
            }
        }
    }

    suspend fun disablePlugin(spec: String): Result<Unit> = runCatching {
        val pkgName = spec.substringBeforeLast('@').ifBlank { spec }
        val next = enabledPlugins().filterNot { it == spec || it.substringBeforeLast('@') == pkgName }
        Graph.api.patchGlobalConfig(buildJsonObject {
            put("plugin", JsonArray(next.map { JsonPrimitive(it) }))
        })
        runCatching { Graph.api.disposeAll() }
        Vault.save()
    }

    /** Infers friendly short engine name for top pills, chips, and composer hints. */
    fun shortEngineName(providerId: String): String = when {
        providerId.contains("openai", true) -> "ChatGPT"
        providerId.contains("anthropic", true) || providerId.contains("claude", true) -> "Claude"
        providerId.contains("google", true) || providerId.contains("gemini", true) -> "Gemini"
        providerId.contains("copilot", true) -> "Copilot"
        providerId.contains("opencode", true) -> "OpenCode"
        providerId.contains("deepseek", true) -> "DeepSeek"
        providerId.contains("openrouter", true) -> "OpenRouter"
        providerId.contains("groq", true) -> "Groq"
        providerId.contains("xai", true) -> "Grok"
        providerId.isBlank() -> "Pocket Fox"
        else -> providerId.replaceFirstChar { it.uppercase() }
    }
}
