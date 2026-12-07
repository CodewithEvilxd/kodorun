package dev.kodorun.pocket.data

import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.api.AgentInfo
import dev.kodorun.pocket.api.EventHub
import dev.kodorun.pocket.api.ModelInfo
import dev.kodorun.pocket.api.OpenCodeApi
import dev.kodorun.pocket.api.ProviderInfo
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch

/** Connected providers, their models and agents: what model selection needs. */
class Catalog(private val api: OpenCodeApi, private val prefs: Prefs, private val events: EventHub) {
    val providers = MutableStateFlow<List<ProviderInfo>>(emptyList())
    val agents = MutableStateFlow<List<AgentInfo>>(emptyList())
    /** Commands and skills for the "/" menu in the input. */
    val commands = MutableStateFlow<List<dev.kodorun.pocket.api.NamedItem>>(emptyList())
    val loaded = MutableStateFlow(false)
    private var defaults: Map<String, String> = emptyMap()

    fun start() {
        Graph.scope.launch { events.generation.collect { if (it > 0) refresh() } }
    }

    suspend fun refresh() {
        runCatching {
            val r = api.connectedProviders()
            providers.value = r.providers.sortedWith(compareBy({ rank(it.id) }, { it.name }))
            defaults = r.default
            loaded.value = true
        }
        runCatching { agents.value = api.agents().filter { !it.hidden && it.mode != "subagent" } }
        runCatching { commands.value = api.commands().sortedWith(compareBy({ if (it.source == "skill") 0 else 1 }, { it.name })) }
        ensureSelection()
    }

    private fun rank(id: String) = when (id) {
        "opencode-go" -> 0; "opencode" -> 1; "anthropic" -> 2; "openai" -> 3; "google" -> 4; "github-copilot" -> 5; "copilot-chat" -> 6; else -> 8
    }

    fun model(providerId: String, modelId: String): ModelInfo? =
        providers.value.firstOrNull { it.id == providerId }?.models?.get(modelId)

    fun provider(id: String): ProviderInfo? = providers.value.firstOrNull { it.id == id }

    private val openAiPreferred = listOf(
        "gpt-6-luna", "gpt-5.4", "gpt-5.3-codex", "gpt-5.2-codex",
        "gpt-5.1-codex", "gpt-5-codex", "gpt-5", "gpt-5-mini",
    )
    private val googlePreferred = listOf(
        "gemini-2.5-flash", "gemini-2.5-pro", "gemini-3-flash-preview", "gemini-3-pro-preview",
        "gemini-3-flash", "gemini-3-pro", "gemini-2.0-flash",
    )
    private val antigravityPreferred = listOf(
        "antigravity-gemini-3-flash",
        "antigravity-gemini-3-pro",
        "antigravity-claude-sonnet-4-6",
        "antigravity-gemini-3.1-pro",
        "antigravity-claude-opus-4-6-thinking",
    )
    private val anthropicPreferred = listOf(
        "claude-sonnet-4-6", "claude-sonnet-4-5", "claude-opus-4-6", "claude-sonnet-4",
        "claude-haiku-4-5", "claude-3-7-sonnet", "claude-3-5-sonnet",
    )
    private val copilotPreferred = listOf(
        "gpt-4.1-2025-04-14", "gpt-4.1", "gpt-4o", "claude-sonnet-4-5", "claude-sonnet-4", "o4-mini",
    )
    private val opencodePreferred = listOf(
        "big-pickle", "subq-savant-1.4-free", "gpt-5-nano", "kimi-k2.5-free", "glm-4.7-free", "minimax-m2.5-free",
    )

    private fun isPenaltyOpenAi(id: String): Boolean {
        val low = id.lowercase()
        return low.contains("-flex") || low.contains("-fast") || low.contains("-sol") ||
            low.contains("healthcare") || low.contains("terra") ||
            low.endsWith("-pro") || low.contains("pro-")
    }

    fun isLowPriorityOpenAi(providerId: String, modelId: String): Boolean =
        providerId == "openai" && isPenaltyOpenAi(modelId)

    private fun isNonCodingGoogle(m: ModelInfo): Boolean {
        val id = m.id.lowercase()
        val name = m.name.lowercase()
        return id.contains("banana") || name.contains("banana") ||
            id.contains("image") || name.contains("image") ||
            id.contains("imagen") || id.contains("veo") ||
            id.contains("tts") || id.contains("embedding") ||
            id.contains("aqa") || id.contains("lite") ||
            id.contains("robotics") || id.contains("computer-use")
    }

    private fun modelRank(providerId: String, m: ModelInfo): Int {
        val id = m.id.lowercase()
        if (providerId == "google") {
            if (isNonCodingGoogle(m)) return 1000
            if (AgentAccounts.isPluginEnabled("opencode-antigravity-auth")) {
                val ag = antigravityPreferred.indexOfFirst { id == it }
                if (ag >= 0) return ag
                val g = googlePreferred.indexOfFirst { id == it || id.startsWith("$it:") }
                if (g >= 0) return 50 + g
            }
        }
        val list = when (providerId) {
            "openai" -> openAiPreferred
            "google" -> googlePreferred
            "anthropic" -> anthropicPreferred
            "github-copilot", "copilot-chat" -> copilotPreferred
            "opencode", "opencode-go" -> opencodePreferred
            else -> emptyList()
        }
        val exact = list.indexOfFirst { id == it || id.startsWith("$it:") }
        if (exact >= 0) return exact
        if (providerId == "openai" && isPenaltyOpenAi(id)) return 1000
        if (providerId == "google" && id.startsWith("antigravity-")) return 1000
        if (m.id.contains("flash", true) && !m.id.contains("lite", true)) return 100
        return 500
    }

    /** Sorts provider models so reliable ChatGPT Go/Plus/Pro, Gemini, Claude & Copilot defaults surface first. */
    fun sortForPicker(providerId: String, models: Collection<ModelInfo>): List<ModelInfo> =
        models.sortedWith(
            compareBy<ModelInfo> { modelRank(providerId, it) }
                .thenByDescending { it.release_date ?: "" }
                .thenBy { it.name },
        )

    private fun pickBest(providerId: String, p: ProviderInfo): ModelInfo? {
        if (providerId == "openai") {
            val oauthActive = AgentAccounts.liveAuthEntries()["openai"]?.optString("type").equals("oauth", true)
            val ordered = sortForPicker(providerId, p.models.values)
            if (oauthActive) return ordered.firstOrNull()
        }
        if (providerId == "google" && AgentAccounts.isPluginEnabled("opencode-antigravity-auth")) {
            sortForPicker(providerId, p.models.values).firstOrNull()?.let { return it }
        }
        return defaults[providerId]?.let { p.models[it] }?.takeUnless { modelRank(providerId, it) >= 1000 }
            ?: sortForPicker(providerId, p.models.values).firstOrNull()
    }

    /** If the selected model is gone, an unauthenticated Google image preview, or an unsupported OpenAI flex tier, pick the safest working model. */
    private fun ensureSelection() {
        val list = providers.value
        if (list.isEmpty()) return
        val liveAuth = AgentAccounts.liveAuthEntries()
        val oauthOpenAi = prefs.providerId == "openai" &&
            liveAuth["openai"]?.optString("type").equals("oauth", true)
        val current = model(prefs.providerId, prefs.modelId)
        val unauthGoogle = prefs.providerId == "google" && !liveAuth.containsKey("google")
        val badModel = current != null && (
            (oauthOpenAi && isPenaltyOpenAi(current.id)) ||
                (prefs.providerId == "google" && isNonCodingGoogle(current))
            )
        if (prefs.hasModel && current != null && !badModel && !unauthGoogle) return
        if (badModel && !unauthGoogle) {
            val preferred = provider(prefs.providerId)?.let { pickBest(prefs.providerId, it) }
            if (preferred != null) {
                prefs.modelId = preferred.id; prefs.variant = ""
                return
            }
        }
        // Recover first to an authenticated flagship provider (e.g. OpenAI) before built-in fallback
        val prioritized = list.sortedBy { if (it.id in liveAuth) 0 else 1 }
        for (p in prioritized) {
            if (p.id == "google" && !liveAuth.containsKey("google")) continue
            val m = pickBest(p.id, p) ?: continue
            prefs.providerId = p.id; prefs.modelId = m.id; prefs.variant = ""
            return
        }
    }

    /** After a provider is connected, select its best reliable model for interactive & consumer use. */
    fun selectBestFor(providerId: String) {
        val candidateIds = when (providerId) {
            "github-copilot" -> listOf("github-copilot", "copilot-chat")
            "opencode-go" -> listOf("opencode-go", "opencode")
            else -> listOf(providerId)
        }
        for (pid in candidateIds) {
            val p = provider(pid) ?: continue
            val m = pickBest(pid, p) ?: continue
            prefs.providerId = p.id; prefs.modelId = m.id; prefs.variant = ""
            return
        }
    }

    /** Finds a reliable fallback model when the current model is rejected by the user's subscription tier. */
    fun fallbackModelFor(providerId: String, avoidModelId: String? = null): ModelInfo? {
        val p = provider(providerId) ?: return null
        return sortForPicker(providerId, p.models.values).firstOrNull { it.id != avoidModelId }
    }

    fun selectedLabel(): String {
        val m = model(prefs.providerId, prefs.modelId)
        return m?.name?.takeIf { it.isNotBlank() } ?: prefs.modelId.ifBlank { "Select model" }
    }
}
