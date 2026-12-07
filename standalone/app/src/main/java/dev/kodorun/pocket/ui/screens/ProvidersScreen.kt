package dev.kodorun.pocket.ui.screens

import android.app.Activity
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.PowerManager
import kotlinx.coroutines.Job
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.api.AllProvider
import dev.kodorun.pocket.api.AuthMethod
import dev.kodorun.pocket.api.str
import dev.kodorun.pocket.data.AgentAccounts
import dev.kodorun.pocket.ui.Nav
import dev.kodorun.pocket.ui.components.AgentBadge
import dev.kodorun.pocket.ui.components.Chip
import dev.kodorun.pocket.ui.components.Ico
import dev.kodorun.pocket.ui.components.IconBtn
import dev.kodorun.pocket.ui.components.Monogram
import dev.kodorun.pocket.ui.components.OcDialog
import dev.kodorun.pocket.ui.components.OcSheet
import dev.kodorun.pocket.ui.components.OcTextField
import dev.kodorun.pocket.ui.components.Pill
import dev.kodorun.pocket.ui.components.SectionLabel
import dev.kodorun.pocket.ui.components.SettingsGroup
import dev.kodorun.pocket.ui.components.SettingsRow
import dev.kodorun.pocket.ui.components.SmallButton
import dev.kodorun.pocket.ui.components.Spinner
import dev.kodorun.pocket.ui.components.TopBar
import dev.kodorun.pocket.ui.components.Txt
import dev.kodorun.pocket.ui.components.tap
import dev.kodorun.pocket.ui.theme.Glisse
import dev.kodorun.pocket.ui.theme.Ic
import dev.kodorun.pocket.ui.theme.Oc
import dev.kodorun.pocket.ui.theme.glisseGlass
import dev.kodorun.pocket.ui.theme.screenBackdrop
import kotlinx.coroutines.launch

/** One-shot handoff so Home, Login, Onboarding or Settings can jump directly into an agent's connect sheet. */
object AgentConnectHandoff {
    var pendingAgentId by mutableStateOf<String?>(null)
}

private data class ConnectTarget(
    val providerId: String,
    val title: String,
    val subtitle: String = "",
    val flagship: AgentAccounts.FlagshipAgent? = null,
    val keyUrl: String? = null,
    val keyHint: String? = null,
)

private data class GatewaySpec(
    val id: String,
    val title: String,
    val desc: String,
    val keyUrl: String,
    val keyHint: String,
)

private val popularOrder = listOf(
    "openai", "google", "anthropic", "github-copilot",
    "opencode-go", "opencode", "openrouter", "deepseek", "xai", "groq", "mistral", "moonshotai",
)

private val quickGateways = listOf(
    GatewaySpec("deepseek", "DeepSeek", "DeepSeek · R1 & V3 reasoning API", "https://platform.deepseek.com/api_keys", "sk-..."),
    GatewaySpec("openrouter", "OpenRouter", "OpenRouter · 200+ cloud models (:free & paid)", "https://openrouter.ai/keys", "sk-or-..."),
    GatewaySpec("xai", "xAI Grok", "xAI Grok · Grok 3 & coding models", "https://console.x.ai/", "xai-..."),
    GatewaySpec("groq", "Groq", "Groq · Ultra-fast LPU inference", "https://console.groq.com/keys", "gsk_..."),
    GatewaySpec("mistral", "Mistral", "Mistral · Codestral & Devstral", "https://console.mistral.ai/api-keys", "Paste Mistral API key"),
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ProvidersScreen(nav: Nav) {
    val c = Oc.c
    val scope = rememberCoroutineScope()
    val prefs = Graph.prefs
    val connected by Graph.catalog.providers.collectAsState()
    var all by remember { mutableStateOf<List<AllProvider>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var query by remember { mutableStateOf("") }
    var target by remember { mutableStateOf<ConnectTarget?>(null) }
    var disconnect by remember { mutableStateOf<String?>(null) }
    var custom by remember { mutableStateOf<String?>(null) }
    var savedAccounts by remember { mutableStateOf(AgentAccounts.savedAccounts()) }
    var liveAuthKeys by remember { mutableStateOf(AgentAccounts.liveAuthEntries()) }
    var switchingUid by remember { mutableStateOf<String?>(null) }
    var openedFromHandoff by remember { mutableStateOf(false) }

    suspend fun load() {
        all = runCatching { Graph.api.allProviders().all }.getOrDefault(emptyList())
        AgentAccounts.syncFromLiveAuth()
        savedAccounts = AgentAccounts.savedAccounts()
        liveAuthKeys = AgentAccounts.liveAuthEntries()
        loading = false
    }

    LaunchedEffect(Unit) {
        load()
        val req = AgentConnectHandoff.pendingAgentId
        if (req != null) {
            AgentConnectHandoff.pendingAgentId = null
            openedFromHandoff = true
            val fl = AgentAccounts.flagship.firstOrNull { it.id == req || it.providerId == req }
            if (fl != null) {
                target = ConnectTarget(fl.providerId, fl.name, fl.subtitle, fl)
            } else if (req == "custom") {
                custom = "custom"
            } else {
                target = ConnectTarget(req, req.replaceFirstChar { it.uppercase() })
            }
        }
    }

    val connectedIds = connected.map { it.id }.toSet()
    val flagshipIds = AgentAccounts.flagship.map { it.providerId }.toSet()
    val gatewayIds = quickGateways.map { it.id }.toSet()
    val available = all.filter {
        it.id !in connectedIds && it.id !in flagshipIds && it.id !in gatewayIds &&
            (query.isBlank() || it.name.contains(query, true) || it.id.contains(query, true))
    }.sortedWith(compareBy({ popularOrder.indexOf(it.id).let { i -> if (i < 0) 999 else i } }, { it.name.lowercase() }))

    Column(Modifier.fillMaxSize().screenBackdrop("ProvidersScreen1")) {
        TopBar(
            "AI Agents & Accounts",
            left = { IconBtn(Ic.Back, { nav.pop() }) },
            right = { IconBtn(Ic.Plus, { custom = "custom" }) },
        )

        LazyColumn(
            Modifier.weight(1f).navigationBarsPadding(),
            contentPadding = PaddingValues(bottom = 36.dp),
        ) {
            // Active status summary pill at top
            item {
                Row(
                    Modifier.padding(horizontal = 16.dp, vertical = 6.dp).fillMaxWidth()
                        .glisseGlass(RoundedCornerShape(16.dp), shadowElevation = 4.dp)
                        .padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    AgentBadge(prefs.providerId.ifBlank { "opencode" }, Glisse.t.iosBlue, prefs.providerId, size = 34.dp)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Txt(
                            if (connected.isEmpty()) "No active accounts connected"
                            else "${connected.size} active · ${AgentAccounts.shortEngineName(prefs.providerId)}",
                            size = 14.sp, weight = FontWeight.SemiBold,
                        )
                        Txt(
                            if (prefs.modelId.isNotBlank()) "Current model: ${Graph.catalog.selectedLabel()}"
                            else "Connect OpenAI, Gemini, Antigravity, Claude or API keys",
                            size = 12.sp, color = c.textDim, maxLines = 1,
                        )
                    }
                    SmallButton(
                        "Models",
                        { nav.push(dev.kodorun.pocket.ui.Route.Models) },
                        filled = false,
                    )
                }
            }

            // 1. Saved Multi-Account Profiles
            if (savedAccounts.isNotEmpty()) {
                item { SectionLabel("Saved accounts") }
                item {
                    SettingsGroup {
                        savedAccounts.forEach { acc ->
                            val liveRaw = liveAuthKeys[acc.providerId]?.toString()
                            val isActive = liveRaw != null && AgentAccounts.isSameCredential(acc.authJson, liveRaw) &&
                                (prefs.providerId == acc.providerId || acc.providerId in connectedIds)
                            val fl = AgentAccounts.flagship.firstOrNull { it.providerId == acc.providerId }
                            val accent = fl?.let { Color(it.accentHex) } ?: Glisse.t.iosBlue
                            val labelText = acc.label.removePrefix("OpenAI · ChatGPT · ").ifBlank { acc.tier }
                            val subText = if (labelText.equals(acc.tier, true)) {
                                AgentAccounts.shortEngineName(acc.providerId)
                            } else {
                                "${AgentAccounts.shortEngineName(acc.providerId)} · ${acc.tier}"
                            }
                            SettingsRow(
                                labelText,
                                subtitle = subText,
                                leading = { AgentBadge(acc.providerId, accent, acc.displayProvider) },
                                trailing = {
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        if (switchingUid == acc.uid) {
                                            Spinner(16.dp)
                                        } else if (prefs.providerId == acc.providerId && isActive) {
                                            Chip("In Use", color = Color.White, bg = Glisse.t.iosGreen)
                                        } else {
                                            SmallButton(if (isActive) "Use" else "Switch", {
                                                switchingUid = acc.uid
                                                scope.launch {
                                                    val ok = AgentAccounts.activateAccount(acc)
                                                    switchingUid = null
                                                    if (ok) {
                                                        Graph.chats.toasts.tryEmit("Switched to ${acc.label}")
                                                        load()
                                                    } else {
                                                        Graph.chats.toasts.tryEmit("Could not switch account — try signing in again")
                                                    }
                                                }
                                            }, filled = true)
                                        }
                                        IconBtn(Ic.Trash, {
                                            AgentAccounts.removeSavedAccount(acc.uid)
                                            savedAccounts = AgentAccounts.savedAccounts()
                                        }, size = 32.dp)
                                    }
                                },
                            )
                        }
                    }
                }
            }

            // 2. Flagship Subscriptions & Accounts
            item { SectionLabel("Flagship subscriptions & accounts") }
            item {
                SettingsGroup {
                    Column {
                        AgentAccounts.flagship.forEachIndexed { idx, agent ->
                            val isConn = AgentAccounts.hasFlagshipCredentials(agent.id, connectedIds, liveAuthKeys)
                            val pluginActive = agent.pluginSpec?.let { AgentAccounts.isPluginEnabled(it) } == true
                            val statusTag = when {
                                agent.id == "antigravity" && isConn -> "Active"
                                isConn -> "Connected"
                                agent.id == "opencode-go" && "opencode" in connectedIds -> "Free Active"
                                pluginActive -> "Plugin Ready"
                                else -> null
                            }
                            Row(
                                Modifier.fillMaxWidth().clickable {
                                    target = ConnectTarget(agent.providerId, agent.name, agent.subtitle, agent)
                                }.padding(horizontal = 16.dp, vertical = 13.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                AgentBadge(agent.iconId, Color(agent.accentHex), agent.name, size = 40.dp, corner = 11.dp)
                                Spacer(Modifier.width(12.dp))
                                Column(Modifier.weight(1f)) {
                                    Txt(agent.name, size = 15.sp, weight = FontWeight.SemiBold, maxLines = 1)
                                    Spacer(Modifier.height(3.dp))
                                    Txt(agent.subtitle, size = 12.sp, color = c.textDim, maxLines = 2, lineHeight = 17.sp)
                                    Spacer(Modifier.height(6.dp))
                                    FlowRow(
                                        Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        verticalArrangement = Arrangement.spacedBy(6.dp),
                                    ) {
                                        if (statusTag == "Connected" || statusTag == "Active") {
                                            Chip(statusTag, color = Color.White, bg = Glisse.t.iosGreen)
                                        } else if (statusTag != null) {
                                            Chip(statusTag, color = Glisse.t.iosBlue, bg = Glisse.t.iosBlue.copy(alpha = 0.14f))
                                        }
                                        Chip(agent.badge, color = Glisse.t.iosBlue, bg = Glisse.t.iosBlue.copy(alpha = 0.11f))
                                        if (statusTag == null && agent.authTags.isNotEmpty()) {
                                            Txt(
                                                agent.authTags.joinToString(" · "),
                                                Modifier.align(Alignment.CenterVertically),
                                                size = 11.sp,
                                                color = c.textDim,
                                                maxLines = 1,
                                            )
                                        }
                                    }
                                }
                                Spacer(Modifier.width(8.dp))
                                Ico(Ic.ChevronRight, tint = c.textDim, size = 18.dp)
                            }
                            if (idx < AgentAccounts.flagship.lastIndex) {
                                Box(Modifier.padding(start = 68.dp).fillMaxWidth().height(0.6.dp).background(c.border))
                            }
                        }
                    }
                }
            }

            // 3. Connected Active Providers (from OpenCode catalog)
            if (connected.isNotEmpty()) {
                item { SectionLabel("Active in OpenCode runtime") }
                item {
                    SettingsGroup {
                        connected.forEach { p ->
                            SettingsRow(
                                p.name.ifBlank { p.id },
                                subtitle = "${p.models.size} models available",
                                leading = { AgentBadge(p.id, Glisse.t.iosBlue, p.name.ifBlank { p.id }) },
                                trailing = {
                                    Txt(
                                        "Disconnect",
                                        Modifier.clip(Oc.pill).clickable { disconnect = p.id }.padding(horizontal = 10.dp, vertical = 10.dp),
                                        size = 13.sp, color = c.danger,
                                    )
                                },
                                onClick = {
                                    Graph.catalog.selectBestFor(p.id)
                                    Graph.chats.toasts.tryEmit("Selected ${p.name.ifBlank { p.id }}")
                                },
                            )
                        }
                    }
                }
            }

            // 4. Gateways & Local Self-Hosted Servers
            item { SectionLabel("Gateways & local servers") }
            item {
                SettingsGroup {
                    quickGateways.forEach { gw ->
                        val isConn = gw.id in connectedIds
                        SettingsRow(
                            gw.title,
                            subtitle = gw.desc,
                            leading = { AgentBadge(gw.id, c.accent, gw.title) },
                            trailing = {
                                if (isConn) Chip("Connected", color = Color.White, bg = Glisse.t.iosGreen)
                                else Ico(Ic.ChevronRight, tint = c.textDim, size = 18.dp)
                            },
                            onClick = { target = ConnectTarget(gw.id, gw.title, gw.desc, keyUrl = gw.keyUrl, keyHint = gw.keyHint) },
                        )
                    }
                    SettingsRow(
                        "Custom Server (Ollama / vLLM / Proxy)",
                        subtitle = "Any OpenAI-compatible or Anthropic-compatible URL",
                        leading = { AgentBadge("ollama", Glisse.t.iosBlue, "Ollama") },
                        chevron = true,
                        onClick = { custom = "custom" },
                    )
                }
            }

            // 5. All remaining providers
            item {
                SectionLabel("More providers")
                Box(Modifier.padding(horizontal = 16.dp)) { OcTextField(query, { query = it }, placeholder = "Search 50+ AI providers…") }
                Spacer(Modifier.height(10.dp))
            }
            if (loading) {
                item { dev.kodorun.pocket.ui.components.Skeleton(Modifier.padding(horizontal = 20.dp, vertical = 8.dp), lines = 4, height = 44.dp) }
            }
            item {
                SettingsGroup {
                    available.take(60).forEach { p ->
                        SettingsRow(
                            p.name.ifBlank { p.id },
                            subtitle = p.id,
                            leading = { Monogram(p.id, p.name.ifBlank { p.id }) },
                            chevron = true,
                            onClick = { target = ConnectTarget(p.id, p.name.ifBlank { p.id }) },
                        )
                    }
                }
            }
        }
    }

    custom?.let { k -> CustomProviderSheet(k == "pollinations") { custom = null; scope.launch { load() } } }
    target?.let { t ->
        ConnectSheet(
            target = t,
            onSwitchTarget = { next -> target = next },
            onOpenConsole = {
                target = null
                openedFromHandoff = false
                nav.push(dev.kodorun.pocket.ui.Route.ConsoleLogin(""))
            },
            onDone = { connectedOk ->
                val returnToCaller = connectedOk && openedFromHandoff
                openedFromHandoff = false
                target = null
                if (returnToCaller) {
                    nav.pop()
                } else {
                    scope.launch { load() }
                }
            },
        )
    }
    disconnect?.let { id ->
        val name = connected.firstOrNull { it.id == id }?.name?.ifBlank { null } ?: id
        OcDialog("Disconnect $name?", { disconnect = null }, "Disconnect", {
            disconnect = null
            scope.launch {
                if (id == dev.kodorun.pocket.data.FreeModels.COPILOT_ID || id == dev.kodorun.pocket.data.FreeModels.POLLINATIONS_ID) dev.kodorun.pocket.data.FreeModels.disable(id)
                else if (dev.kodorun.pocket.data.CustomProviders.isCustom(id, runCatching { Graph.api.config() }.getOrNull())) dev.kodorun.pocket.data.CustomProviders.remove(id)
                else runCatching { Graph.api.removeAuth(id); Graph.api.disposeAll() }
                Graph.catalog.refresh(); load()
            }
        }, danger = true) { Txt("Its active token or key is removed from OpenCode runtime. Saved account backups stay in your vault unless deleted.", size = 15.sp, color = Oc.c.textDim) }
    }
}

private fun openAuthSheet(ctx: Context, url: String, darkSurface: Boolean) {
    val uri = Uri.parse(url)
    val customTabIntent = Intent(Intent.ACTION_VIEW, uri).apply {
        putExtras(Bundle().apply { putBinder("android.support.customtabs.extra.SESSION", null) })
        putExtra(
            "android.support.customtabs.extra.TOOLBAR_COLOR",
            if (darkSurface) 0xFF0A0B0E.toInt() else 0xFFF2F2F7.toInt(),
        )
        putExtra("android.support.customtabs.extra.TITLE_VISIBILITY", 1)
        putExtra("androidx.browser.customtabs.extra.SHARE_STATE", 2)
        if (ctx !is Activity) addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    runCatching { ctx.startActivity(customTabIntent) }.onFailure {
        ctx.startActivity(Intent(Intent.ACTION_VIEW, uri).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
}

@Composable
private fun ConnectSheet(
    target: ConnectTarget,
    onSwitchTarget: (ConnectTarget) -> Unit,
    onOpenConsole: () -> Unit,
    onDone: (connected: Boolean) -> Unit,
) {
    val c = Oc.c
    val isDark = c.isDark
    val ctx = LocalContext.current
    val clip = LocalClipboardManager.current
    val scope = rememberCoroutineScope()
    val fl = target.flagship

    var methods by remember(target.providerId, fl?.id) { mutableStateOf<List<AuthMethod>?>(null) }
    var key by remember(target.providerId, fl?.id) { mutableStateOf("") }
    var googleProjectId by remember(target.providerId, fl?.id) { mutableStateOf("") }
    var labelEdited by remember(target.providerId, fl?.id) { mutableStateOf(false) }
    var selectedTier by remember(target.providerId, fl?.id) { mutableStateOf(fl?.defaultTier ?: "API Key") }
    var accountLabel by remember(target.providerId, fl?.id) {
        mutableStateOf(fl?.defaultTier ?: target.title)
    }
    var busy by remember(target.providerId, fl?.id) { mutableStateOf(false) }
    var statusText by remember(target.providerId, fl?.id) { mutableStateOf<String?>(null) }
    var error by remember(target.providerId, fl?.id) { mutableStateOf<String?>(null) }
    var oauthIndex by remember(target.providerId, fl?.id) { mutableStateOf<Int?>(null) }
    var oauthHint by remember(target.providerId, fl?.id) { mutableStateOf<String?>(null) }
    var oauthCodeBadge by remember(target.providerId, fl?.id) { mutableStateOf<String?>(null) }
    var oauthMode by remember(target.providerId, fl?.id) { mutableStateOf("code") }
    var showManualFallback by remember(target.providerId, fl?.id) { mutableStateOf(false) }
    var code by remember(target.providerId, fl?.id) { mutableStateOf("") }
    val promptInputs = remember(target.providerId, fl?.id) { mutableStateMapOf<String, String>() }
    var oauthJob by remember(target.providerId, fl?.id) { mutableStateOf<Job?>(null) }
    var pluginEnabled by remember(target.providerId, fl?.id) {
        mutableStateOf(fl?.pluginSpec?.let { AgentAccounts.isPluginEnabled(it) } == true)
    }

    suspend fun refreshMethods(): List<AuthMethod> {
        val map = runCatching { Graph.api.providerAuthMethods() }.getOrDefault(emptyMap())
        val raw = map[target.providerId].orEmpty()
        val list = if (raw.any { it.type == "api" }) raw else raw + AuthMethod("api", "API key")
        methods = list
        return list
    }

    LaunchedEffect(target.providerId, fl?.id, pluginEnabled) {
        refreshMethods()
    }

    DisposableEffect(target.providerId, fl?.id) {
        onDispose { oauthJob?.cancel() }
    }

    // Clipboard auto-detection when returning from Chrome Custom Tabs or AI Studio
    val owner = LocalLifecycleOwner.current
    DisposableEffect(owner, oauthIndex, target.providerId) {
        val obs = LifecycleEventObserver { _, e ->
            if (e == Lifecycle.Event.ON_RESUME) {
                val cm = ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                val text = cm.primaryClip?.getItemAt(0)?.coerceToText(ctx)?.toString()?.trim().orEmpty()
                if (oauthIndex != null && code.isBlank() && (text.startsWith("http://localhost") || text.startsWith("http://127.0.0.1") || (oauthMode == "code" && text.length >= 10 && !text.contains(' ')))) {
                    code = text
                } else if (key.isBlank() && Regex("^(sk-|AIza|gsk_|sk-or-)[A-Za-z0-9_\\-]{16,}").matches(text)) {
                    key = text
                }
            }
        }
        owner.lifecycle.addObserver(obs)
        onDispose { owner.lifecycle.removeObserver(obs) }
    }

    fun finish(tierUsed: String) {
        scope.launch {
            if (target.providerId == "github-copilot") {
                runCatching { dev.kodorun.pocket.data.FreeModels.enableCopilot(select = false) }
            } else if (fl?.id == "antigravity") {
                AgentAccounts.seedAntigravityModels()
            }
            runCatching { Graph.api.disposeAll() }
            runCatching { Graph.catalog.refresh() }
            AgentAccounts.recordActiveCredential(
                providerId = target.providerId,
                displayProvider = target.title,
                label = accountLabel,
                tier = tierUsed,
                pluginSpec = fl?.pluginSpec.takeIf { pluginEnabled },
            )
            Graph.catalog.selectBestFor(target.providerId)
            Graph.prefs.signedIn = if (tierUsed.contains("API", true)) "key" else "oauth"
            Graph.prefs.loginSeen = true
            Graph.chats.toasts.tryEmit("${target.title} ($tierUsed) ready to code")
            onDone(true)
        }
    }

    fun launchOAuth(methodIndex: Int, inputs: Map<String, String>) {
        oauthJob?.cancel()
        busy = true
        error = null
        statusText = null
        oauthCodeBadge = null
        showManualFallback = false
        oauthJob = scope.launch {
            val pm = ctx.getSystemService(Context.POWER_SERVICE) as? PowerManager
            val wl = runCatching { pm?.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "KodoPocket::OAuthWait") }.getOrNull()
            try {
                if (fl?.id == "google" && googleProjectId.isNotBlank()) {
                    AgentAccounts.setGoogleProjectId(googleProjectId)
                }
                val r = runCatching { Graph.api.oauthAuthorize(target.providerId, methodIndex, inputs) }
                    .getOrElse {
                        error = it.message ?: "Could not start sign-in"
                        busy = false
                        return@launch
                    }
                oauthIndex = methodIndex
                oauthMode = r.str("method") ?: "code"
                val instr = r.str("instructions")
                oauthHint = if (oauthMode == "code" && fl?.id == "antigravity") {
                    "Complete Google sign-in in browser, then copy the final http://localhost:51121/... address bar URL and paste it below."
                } else {
                    instr
                }
                oauthCodeBadge = instr?.let { Regex("[A-Z0-9]{4}-[A-Z0-9]{4,5}").find(it)?.value }
                r.str("url")?.let { u -> openAuthSheet(ctx, u, isDark) }
                if (oauthMode == "auto") {
                    statusText = "Waiting for sign-in confirmation in browser…"
                    runCatching { wl?.acquire(5 * 60 * 1000L) }
                    runCatching { Graph.api.oauthCallback(target.providerId, methodIndex, null) }
                        .onSuccess {
                            statusText = null
                            finish(selectedTier)
                        }
                        .onFailure { ex ->
                            if (ex is kotlinx.coroutines.CancellationException) throw ex
                            error = ex.message ?: "Sign-in timed out — try Device Code or paste the localhost URL below."
                            statusText = null
                            busy = false
                        }
                } else {
                    busy = false
                }
            } finally {
                runCatching { if (wl?.isHeld == true) wl.release() }
            }
        }
    }

    OcSheet({ onDone(false) }, target.title, skipHalf = true) {
        Column(
            Modifier.verticalScroll(rememberScrollState()).padding(horizontal = 16.dp).padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // Identity + Tier Picker
            Row(verticalAlignment = Alignment.CenterVertically) {
                AgentBadge(fl?.iconId ?: target.providerId, fl?.let { Color(it.accentHex) } ?: Glisse.t.iosBlue, target.title, size = 42.dp)
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Txt(target.subtitle.ifBlank { "Connect subscription or API key" }, size = 13.sp, color = c.textDim, lineHeight = 18.sp)
                }
            }

            OcTextField(
                accountLabel,
                { accountLabel = it; labelEdited = true },
                placeholder = "Account profile name (e.g. Work ChatGPT Go)",
            )
            val tierChoices = remember(target.providerId, fl?.id) {
                when {
                    fl?.id == "antigravity" -> listOf("Antigravity", "Gemini Pro", "Gemini Ultra")
                    target.providerId == "openai" -> listOf("ChatGPT Go", "ChatGPT Plus", "ChatGPT Pro", "API Key")
                    target.providerId == "google" -> listOf("AI Studio", "Gemini Pro", "Gemini Ultra", "Workspace")
                    target.providerId == "anthropic" -> listOf("Claude Pro", "Claude Max", "API Key")
                    target.providerId == "github-copilot" -> listOf("Free", "Copilot Pro", "Business")
                    else -> listOf("API Key", "Work", "Personal")
                }
            }
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                tierChoices.forEach { tier ->
                    val sel = selectedTier == tier
                    Box(
                        Modifier.clip(CircleShape)
                            .background(if (sel) Glisse.t.iosBlue else c.surfaceHigh)
                            .tap {
                                selectedTier = tier
                                if (!labelEdited) accountLabel = tier
                            }
                            .padding(horizontal = 12.dp, vertical = 6.dp),
                    ) { Txt(tier, size = 12.sp, color = if (sel) Color.White else c.text, weight = FontWeight.Medium, maxLines = 1, raw = true) }
                }
            }

            // OpenCode Zen & Go 1-Tap In-App Console Sign-In
            if (target.providerId.startsWith("opencode")) {
                Column(
                    Modifier.fillMaxWidth().glisseGlass(RoundedCornerShape(16.dp), shadowElevation = 3.dp).padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Txt("OpenCode Console Sign-In", size = 15.sp, weight = FontWeight.SemiBold)
                    Txt(
                        "Sign in with GitHub, Email, or Google inside KodoPocket to create one key for Zen & Go.",
                        size = 12.sp, color = c.textDim, lineHeight = 17.sp,
                    )
                    Pill("Sign in to OpenCode", onOpenConsole, enabled = !busy, modifier = Modifier.fillMaxWidth())
                }
            }

            // 1-Tap Flagship Sign-In when OAuth requires an OpenCode plugin (Gemini / Antigravity / Claude)
            val oauthList = methods?.mapIndexedNotNull { idx, m -> if (m.type == "oauth") idx to m else null }.orEmpty()
            if (fl?.pluginSpec != null && (!pluginEnabled || oauthList.isEmpty())) {
                val spec = fl.pluginSpec
                Column(
                    Modifier.fillMaxWidth().glisseGlass(RoundedCornerShape(16.dp), shadowElevation = 3.dp).padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Txt(
                        when {
                            fl.id == "antigravity" -> "Google Antigravity OAuth"
                            target.providerId == "google" -> "Gemini Workspace OAuth"
                            else -> "Claude Pro / Max OAuth"
                        },
                        size = 15.sp, weight = FontWeight.SemiBold,
                    )
                    Txt(
                        when {
                            pluginEnabled -> "Plugin active ($spec) — reloading login options…"
                            fl.id == "antigravity" -> "Enables $spec and signs in via Google for Gemini 3 & Claude 4.6 models."
                            fl.id == "google" -> "For Google Workspace / Code Assist ($spec). Individual users: use AI Studio Key below or Antigravity."
                            else -> "Enables $spec for Claude Pro / Max OAuth login."
                        },
                        size = 12.sp, color = c.textDim, lineHeight = 17.sp,
                    )
                    if (fl.id == "google") {
                        OcTextField(
                            googleProjectId,
                            { googleProjectId = it },
                            placeholder = "Project ID (Workspace optional)",
                        )
                    }
                    Pill(
                        if (busy) "Preparing sign-in…"
                        else when {
                            fl.id == "antigravity" -> "Sign in with Google"
                            target.providerId == "google" -> "Workspace OAuth"
                            else -> "Sign in with Claude"
                        },
                        {
                            busy = true; error = null; statusText = "Installing $spec in OpenCode…"
                            scope.launch {
                                AgentAccounts.enablePlugin(spec, waitForProvider = target.providerId)
                                    .onSuccess {
                                        pluginEnabled = true
                                        val refreshed = refreshMethods()
                                        val firstOauth = refreshed.indexOfFirst { it.type == "oauth" }
                                        if (firstOauth >= 0) {
                                            launchOAuth(firstOauth, emptyMap())
                                        } else {
                                            statusText = "Plugin installed — tap Reload if OAuth options don't appear."
                                            busy = false
                                        }
                                    }
                                    .onFailure {
                                        error = it.message ?: "Could not prepare OAuth plugin"
                                        statusText = null
                                        busy = false
                                    }
                            }
                        },
                        enabled = !busy,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    if (fl.id == "google") {
                        val ag = AgentAccounts.flagship.firstOrNull { it.id == "antigravity" }
                        ag?.let {
                            Row(
                                Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(c.surfaceHigh)
                                    .tap { onSwitchTarget(ConnectTarget(ag.providerId, ag.name, ag.subtitle, ag)) }
                                    .padding(horizontal = 12.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Txt("Personal Gmail (no Cloud project ID)? Use Antigravity", Modifier.weight(1f), size = 12.sp, color = Glisse.t.iosBlue)
                                Ico(Ic.ChevronRight, tint = Glisse.t.iosBlue, size = 16.dp)
                            }
                        }
                    }
                }
            } else if (fl?.pluginSpec != null) {
                Row(
                    Modifier.fillMaxWidth().glisseGlass(RoundedCornerShape(14.dp), shadowElevation = 2.dp).padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(Modifier.weight(1f)) {
                        Txt(
                            if (fl.id == "antigravity") "Google Antigravity Plugin"
                            else if (target.providerId == "google") "Gemini Workspace OAuth"
                            else "Claude OAuth Plugin",
                            size = 13.sp, weight = FontWeight.SemiBold,
                        )
                        Txt("Active · ${fl.pluginSpec}", size = 11.sp, color = Glisse.t.iosGreen, maxLines = 1)
                    }
                    SmallButton("Reload", {
                        busy = true; error = null
                        scope.launch {
                            AgentAccounts.enablePlugin(fl.pluginSpec, waitForProvider = target.providerId)
                            refreshMethods()
                            busy = false
                        }
                    }, filled = false)
                }
                if (fl.id == "google") {
                    OcTextField(
                        googleProjectId,
                        { googleProjectId = it },
                        placeholder = "Project ID (Workspace optional)",
                    )
                }
            }

            statusText?.let { Txt(it, size = 13.sp, color = Glisse.t.iosBlue) }

            if (methods == null) {
                Box(Modifier.fillMaxWidth().padding(20.dp), contentAlignment = Alignment.Center) { Spinner(26.dp) }
            }

            val hideOAuthCards = fl?.pluginSpec != null && !pluginEnabled
            methods?.forEachIndexed { i, m ->
                if (m.type == "oauth" && !hideOAuthCards) {
                    val isOpenAiBrowser = target.providerId == "openai" && m.label.contains("browser", true)
                    val isOpenAiDevice = target.providerId == "openai" && (m.label.contains("headless", true) || m.label.contains("device", true))
                    val cardTitle = when {
                        isOpenAiBrowser -> "ChatGPT Go / Plus / Pro · Browser Login"
                        isOpenAiDevice -> "ChatGPT Go / Plus / Pro · Device Code"
                        fl?.id == "antigravity" -> "Google Antigravity OAuth"
                        target.providerId == "google" -> "Gemini Workspace OAuth"
                        else -> m.label.ifBlank { "Sign in with OAuth" }
                    }
                    val helperNote = when {
                        isOpenAiBrowser -> "Works with ChatGPT Go ($8/₹399), Plus & Pro plans using OpenAI OAuth."
                        isOpenAiDevice -> "Recommended on mobile VPNs — sign in at auth.openai.com/codex/device and enter the code."
                        fl?.id == "antigravity" -> "Signs in via Google OAuth to unlock Gemini 3 Pro/Flash and Antigravity Claude 4.6."
                        target.providerId == "anthropic" && m.label.contains("Claude Pro", true) -> "Sign in with your claude.ai Pro or Max account and paste the authorization code."
                        target.providerId == "github-copilot" -> "Opens github.com/login/device — confirm the 8-character code once in your browser."
                        else -> null
                    }
                    // Seed default values for select prompts so conditional prompts evaluate cleanly
                    m.prompts.filter { it.type == "select" && it.options.isNotEmpty() }.forEach { pr ->
                        if (!promptInputs.containsKey(pr.key)) promptInputs[pr.key] = pr.options.first().value
                    }
                    val visiblePrompts = m.prompts.filter { pr ->
                        val w = pr.whenCond
                        w == null || if (w.op == "neq") promptInputs[w.key] != w.value else promptInputs[w.key] == w.value
                    }
                    Column(
                        Modifier.fillMaxWidth().glisseGlass(RoundedCornerShape(16.dp), shadowElevation = 3.dp).padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Txt(cardTitle, size = 15.sp, weight = FontWeight.SemiBold)
                        helperNote?.let { Txt(it, size = 12.sp, color = c.textDim, lineHeight = 17.sp) }
                        visiblePrompts.forEach { pr ->
                            if (pr.type == "select" && pr.options.isNotEmpty()) {
                                val currentVal = promptInputs[pr.key] ?: pr.options.first().value
                                Txt(pr.message.ifBlank { pr.key }, size = 12.sp, color = c.textDim)
                                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    pr.options.forEach { opt ->
                                        val active = currentVal == opt.value
                                        Box(
                                            Modifier.clip(CircleShape)
                                                .background(if (active) Glisse.t.iosBlue else c.surfaceHigh)
                                                .tap { promptInputs[pr.key] = opt.value }
                                                .padding(horizontal = 12.dp, vertical = 6.dp),
                                        ) { Txt(opt.label, size = 12.sp, color = if (active) Color.White else c.text) }
                                    }
                                }
                            } else {
                                val valStr = promptInputs[pr.key].orEmpty()
                                OcTextField(valStr, { promptInputs[pr.key] = it }, placeholder = pr.placeholder ?: pr.message)
                            }
                        }
                        val btnLabel = when {
                            busy && oauthIndex == i -> "Waiting…"
                            isOpenAiBrowser || m.label.contains("browser", true) -> "Sign in with Browser"
                            isOpenAiDevice || m.label.contains("headless", true) || m.label.contains("device", true) -> "Sign in with Device Code"
                            target.providerId == "google" -> "Sign in with Google"
                            target.providerId == "github-copilot" -> "Sign in with GitHub"
                            target.providerId == "anthropic" && m.label.contains("Claude Pro", true) -> "Sign in with Claude"
                            target.providerId == "anthropic" && m.label.contains("Create", true) -> "Create API Key"
                            m.label.isNotBlank() -> m.label
                            else -> "Sign in with OAuth"
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                            Pill(
                                btnLabel,
                                {
                                    val visibleKeys = visiblePrompts.map { it.key }.toSet()
                                    val inputsMap = if (visibleKeys.isEmpty()) {
                                        emptyMap()
                                    } else {
                                        promptInputs.filterKeys { it in visibleKeys }
                                    }
                                    launchOAuth(i, inputsMap)
                                },
                                enabled = !busy,
                                modifier = Modifier.weight(1f),
                            )
                            if (busy && oauthIndex == i) {
                                SmallButton("Cancel", {
                                    oauthJob?.cancel()
                                    busy = false
                                    statusText = null
                                }, filled = false)
                            }
                        }
                    }
                }
            }

            oauthCodeBadge?.let { otp ->
                Box(
                    Modifier.fillMaxWidth().glisseGlass(RoundedCornerShape(16.dp), shadowElevation = 4.dp)
                        .tap { clip.setText(AnnotatedString(otp)); Graph.chats.toasts.tryEmit("Code $otp copied") }
                        .padding(vertical = 14.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Txt("Tap to copy verification code", size = 12.sp, color = c.textDim)
                        Spacer(Modifier.height(4.dp))
                        Txt(otp, size = 28.sp, family = Oc.mono, weight = FontWeight.Bold, color = Glisse.t.iosBlue)
                    }
                }
            }

            oauthHint?.let { Txt(it, size = 13.sp, color = c.textDim, lineHeight = 19.sp) }

            if (oauthIndex != null && oauthMode == "auto" && oauthCodeBadge == null) {
                Txt(
                    if (showManualFallback) "Hide manual callback URL" else "Redirect blocked? Paste localhost callback URL",
                    Modifier.tap { showManualFallback = !showManualFallback }.padding(vertical = 4.dp),
                    size = 12.sp,
                    color = Glisse.t.iosBlue,
                )
            }

            if (oauthIndex != null && (oauthMode == "code" || showManualFallback)) {
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    OcTextField(
                        code,
                        { code = it },
                        modifier = Modifier.weight(1f),
                        placeholder = if (target.providerId == "anthropic") "Paste code#state from browser" else "Paste authorization code or localhost URL",
                        mono = true,
                    )
                    SmallButton("Paste", {
                        val pasted = clip.getText()?.text?.trim().orEmpty()
                        if (pasted.isNotEmpty()) code = pasted
                    }, filled = false)
                }
                Pill("Complete sign-in", {
                    oauthJob?.cancel()
                    busy = true; error = null
                    scope.launch {
                        runCatching { Graph.api.oauthCallback(target.providerId, oauthIndex!!, code.trim()) }
                            .onSuccess { finish(selectedTier) }
                            .onFailure { error = it.message ?: "Code verification failed" }
                        busy = false
                    }
                }, enabled = code.isNotBlank(), modifier = Modifier.fillMaxWidth())
            }

            // Direct API Key section (omitted on Antigravity which is strictly Google OAuth)
            if (fl?.id != "antigravity") {
                Column(
                    Modifier.fillMaxWidth().glisseGlass(RoundedCornerShape(16.dp), shadowElevation = 2.dp).padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Txt(
                            if (fl?.id == "google") "Google AI Studio Key" else "API Key",
                            Modifier.weight(1f),
                            size = 15.sp,
                            weight = FontWeight.SemiBold,
                        )
                        val keyLink = fl?.keyUrl ?: target.keyUrl ?: if (target.providerId.startsWith("opencode")) "https://opencode.ai/console" else null
                        keyLink?.let { url ->
                            SmallButton("Get key", {
                                openAuthSheet(ctx, url, isDark)
                            })
                        }
                    }
                    OcTextField(key, { key = it }, placeholder = fl?.keyHint ?: target.keyHint ?: "Paste API key", password = true, mono = true)
                    Pill(
                        if (busy && oauthIndex == null) "Connecting…" else "Save Key & Connect",
                        {
                            busy = true; error = null
                            scope.launch {
                                runCatching {
                                    Graph.api.setApiKey(target.providerId, key.trim())
                                    if (target.providerId == "opencode") runCatching { Graph.api.setApiKey("opencode-go", key.trim()) }
                                    else if (target.providerId == "opencode-go") runCatching { Graph.api.setApiKey("opencode", key.trim()) }
                                }
                                    .onSuccess { finish(selectedTier.ifBlank { "API Key" }) }
                                    .onFailure { error = it.message ?: "Could not save key" }
                                busy = false
                            }
                        },
                        enabled = key.isNotBlank() && !busy,
                        filled = oauthList.isEmpty() && fl?.pluginSpec == null && !target.providerId.startsWith("opencode"),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }

            error?.let { Txt(it, size = 14.sp, color = c.danger, lineHeight = 19.sp) }
        }
    }
}
