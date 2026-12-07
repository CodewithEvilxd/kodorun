package dev.kodorun.pocket.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.repeatOnLifecycle
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.R
import dev.kodorun.pocket.data.AgentAccounts
import dev.kodorun.pocket.data.CHAT_DIR
import dev.kodorun.pocket.ui.Nav
import dev.kodorun.pocket.ui.Route
import dev.kodorun.pocket.ui.components.AgentBadge
import dev.kodorun.pocket.ui.components.ComposerHost
import dev.kodorun.pocket.ui.components.GhostCloud
import dev.kodorun.pocket.ui.components.GhostToggleCompact
import dev.kodorun.pocket.ui.components.Ico
import dev.kodorun.pocket.ui.components.KodoRootHeader
import dev.kodorun.pocket.ui.components.LocalBottomDockHeight
import dev.kodorun.pocket.ui.components.PixelCloud
import dev.kodorun.pocket.ui.components.Txt
import dev.kodorun.pocket.ui.components.rememberComposerState
import dev.kodorun.pocket.ui.components.tap
import dev.kodorun.pocket.ui.theme.Glisse
import dev.kodorun.pocket.ui.theme.Ic
import dev.kodorun.pocket.ui.theme.Oc
import dev.kodorun.pocket.ui.theme.glisseGlass
import dev.kodorun.pocket.ui.theme.lookBackdrop
import kotlinx.coroutines.launch

@Composable
fun HomeScreen(nav: Nav, onMenu: () -> Unit, code: Boolean = false) {
    val c = Oc.c
    val ctx = LocalContext.current
    val scope = rememberCoroutineScope()
    val state = rememberComposerState()
    var sending by remember { mutableStateOf(false) }
    var voiceHome by remember { mutableStateOf(false) }
    var picker by remember { mutableStateOf(false) }
    var ghost by remember { mutableStateOf(false) }
    var shown by remember { mutableStateOf(false) }
    androidx.compose.runtime.LaunchedEffect(Unit) { shown = true }
    val activeDevice by Graph.devices.activeId.collectAsState()
    val connected by Graph.events.connected.collectAsState()
    var dirRev by remember { mutableStateOf(0) }
    androidx.compose.runtime.LaunchedEffect(activeDevice, connected) {
        if (activeDevice.isNotEmpty() && connected && Graph.prefs.currentDir.isBlank()) {
            runCatching { Graph.api.serverDirectory() }.getOrNull()?.let { Graph.prefs.currentDir = it; dirRev++ }
        }
    }
    val dirName = remember(dirRev, picker, Graph.prefs.currentDir) {
        Graph.prefs.currentDir.trimEnd('/').substringAfterLast('/').ifBlank { "workspace" }
    }
    val density = androidx.compose.ui.platform.LocalDensity.current
    val screenW = androidx.compose.ui.platform.LocalConfiguration.current.screenWidthDp.dp
    val measurer = androidx.compose.ui.text.rememberTextMeasurer()

    var flightText by remember { mutableStateOf<String?>(null) }
    var composerRect by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    val prog = remember { androidx.compose.animation.core.Animatable(0f) }

    val life = androidx.lifecycle.compose.LocalLifecycleOwner.current.lifecycle
    androidx.compose.runtime.LaunchedEffect(life) {
        life.repeatOnLifecycle(androidx.lifecycle.Lifecycle.State.RESUMED) {
            dev.kodorun.pocket.data.ShareInbox.pending.collect { sh ->
                if (sh == null) return@collect
                state.text = if (state.text.isBlank()) sh.text else state.text.trimEnd() + "\n" + sh.text
                sh.uris.forEach { u -> state.attachments.add(dev.kodorun.pocket.data.Attachments.describe(ctx, u)) }
                dev.kodorun.pocket.data.ShareInbox.pending.value = null
            }
        }
    }

    Box(Modifier.fillMaxSize().lookBackdrop(home = true)) {
        val providers by Graph.catalog.providers.collectAsState()
        val activeProvider = providers.firstOrNull { it.id == Graph.prefs.providerId }
        val rawModelName = activeProvider?.models?.get(Graph.prefs.modelId)?.name?.takeIf { it.isNotBlank() }
            ?: Graph.prefs.modelId.ifBlank { "Model" }
        val modelShort = rawModelName.removeSuffix(" Free").trim()

        Column(Modifier.fillMaxSize().imePadding()) {
            KodoRootHeader(
                title = if (code) "/$dirName" else "KodoPocket",
                onMenu = onMenu,
                modifier = Modifier.graphicsLayer { alpha = 1f - prog.value },
                showRuntimeStatus = false,
                rightActions = {
                    Row(
                        Modifier
                            .clip(CircleShape)
                            .tap(scale = 0.95f) { state.showModel = true }
                            .padding(start = 2.dp, end = 4.dp, top = 4.dp, bottom = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        AgentBadge(
                            Graph.prefs.providerId.ifBlank { "opencode" },
                            Glisse.t.iosBlue,
                            Graph.prefs.providerId,
                            size = 18.dp,
                            corner = 5.dp,
                        )
                        Spacer(Modifier.width(6.dp))
                        Txt(
                            modelShort,
                            Modifier.widthIn(max = 104.dp),
                            size = 12.5.sp,
                            weight = FontWeight.Medium,
                            maxLines = 1,
                            raw = true,
                        )
                        Spacer(Modifier.width(3.dp))
                        Ico(Ic.ChevronDown, tint = c.textDim, size = 12.dp)
                    }
                    Box(Modifier.width(0.75.dp).height(18.dp).background(Glisse.t.separator))
                    GhostToggleCompact(ghost) { ghost = !ghost }
                },
            )
            dev.kodorun.pocket.ui.components.InterruptedBanner { nav.openChat(it) }
            dev.kodorun.pocket.ui.components.AccessBanner()

            Column(
                Modifier.weight(1f).fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .graphicsLayer { alpha = 1f - prog.value * 1.6f; translationY = -prog.value * 40f },
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
            ) {
                androidx.compose.animation.AnimatedContent(ghost, label = "home-mode", transitionSpec = { fadeIn() togetherWith fadeOut() }) { g ->
                    AnimatedVisibility(
                        shown,
                        enter = fadeIn(androidx.compose.animation.core.tween(240)) +
                            androidx.compose.animation.slideInVertically(androidx.compose.animation.core.tween(240)) { it / 8 },
                    ) {
                        if (g) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.padding(horizontal = 32.dp)) {
                                GhostCloud(112.dp, eyesLook = state.text.isNotEmpty())
                                Spacer(Modifier.height(18.dp))
                                Txt("Stealth Pocket Chat", size = 22.sp, weight = FontWeight.SemiBold)
                                Spacer(Modifier.height(8.dp))
                                Txt(
                                    "Ephemeral session: excluded from recents and memory, deleted automatically when you exit.",
                                    size = 14.5.sp, color = c.textDim, align = TextAlign.Center, lineHeight = 21.sp,
                                )
                            }
                        } else {
                            CommandDeckHero(
                                nav = nav,
                                code = code,
                                dirName = dirName,
                                typing = state.text.isNotEmpty(),
                                onPickProject = { picker = true },
                                onFillPrompt = { state.text = it },
                            )
                        }
                    }
                }
                Spacer(Modifier.height(8.dp))
            }

            Column(
                Modifier.navigationBarsPadding()
                    .padding(bottom = LocalBottomDockHeight.current)
                    .onGloballyPositioned { composerRect = it.boundsInRoot() }
                    .graphicsLayer { alpha = 1f - prog.value * 1.4f; translationY = prog.value * 90f },
            ) {
                ComposerHost(
                    state = state, nav = nav, busy = sending, dashed = ghost,
                    placeholder = if (ghost) "Ask privately (not saved)…"
                    else if (code) "Ask about /$dirName…"
                    else "Ask ${AgentAccounts.shortEngineName(Graph.prefs.providerId)}…",
                    onStop = {},
                    onVoice = if (code || ghost) null else ({ voiceHome = true }),
                    onSend = {
                        val text = state.text.trim()
                        val atts = state.attachments.toList()
                        state.clear(); sending = true; flightText = text
                        scope.launch {
                            try {
                                val dir = if (code || Graph.devices.isRemote) Graph.prefs.currentDir else CHAT_DIR
                                if (!Graph.devices.isRemote) Graph.paths.host(dir).mkdirs()
                                val flight = launch { prog.animateTo(1f, androidx.compose.animation.core.tween(300, easing = androidx.compose.animation.core.FastOutSlowInEasing)) }
                                if (!dev.kodorun.pocket.data.MegaSearch.ready(null)) throw dev.kodorun.pocket.data.MegaSearch.Cancelled()
                                val s = Graph.chats.createSession(dir)
                                if (ghost) Graph.chats.markIncognito(s.id)
                                Graph.chats.send(ctx, s.id, text, atts)
                                flight.join()
                                nav.openChatInstant(s.id)
                            } catch (e: Exception) {
                                Graph.chats.toasts.tryEmit(e.message ?: "Could not start session")
                                state.text = text; state.attachments.addAll(atts)
                                flightText = null; prog.snapTo(0f)
                            } finally { sending = false }
                        }
                    },
                )
            }
        }

        if (voiceHome) VoiceMode(null) { sid -> voiceHome = false; sid?.let { nav.openChatInstant(it) } }
        flightText?.let { text ->
            val bubbleMaxW = screenW * 0.88f
            val maxTextPx = with(density) { (bubbleMaxW - 36.dp).roundToPx() }
            val bodyFont = Oc.body
            val layout = remember(text, maxTextPx) {
                measurer.measure(text, androidx.compose.ui.text.TextStyle(fontSize = 16.sp, lineHeight = 23.sp, fontFamily = bodyFont), constraints = androidx.compose.ui.unit.Constraints(maxWidth = maxTextPx))
            }
            val toW = if (Oc.terminal) screenW - 32.dp else with(density) { layout.size.width.toDp() } + 36.dp
            val toH = with(density) { layout.size.height.toDp() } + 24.dp
            val e = prog.value
            val fromW = with(density) { composerRect.width.toDp() }
            val fromH = 64.dp
            val fromX = with(density) { composerRect.left.toDp() }
            val fromY = with(density) { composerRect.top.toDp() }
            val toX = if (Oc.terminal) 16.dp else screenW - 16.dp - toW
            val toY = 168.dp
            fun lerpDp(a: androidx.compose.ui.unit.Dp, b: androidx.compose.ui.unit.Dp) = a + (b - a) * e
            Box(
                Modifier.offset(lerpDp(fromX, toX), lerpDp(fromY, toY)).size(lerpDp(fromW, toW), lerpDp(fromH, toH))
                    .clip(Oc.round(lerpDp(32.dp, 22.dp)))
                    .background(androidx.compose.ui.graphics.lerp(c.surface, c.userBubble, e)),
            ) {
                Text(
                    text, color = c.text, fontSize = 16.sp, lineHeight = 23.sp, fontFamily = Oc.body,
                    modifier = Modifier.padding(horizontal = lerpDp(24.dp, 18.dp), vertical = lerpDp(18.dp, 12.dp)),
                )
            }
        }
    }
    if (picker) ProjectPicker({ picker = false })
}

@Composable
private fun CommandDeckHero(
    nav: Nav,
    code: Boolean,
    dirName: String,
    typing: Boolean,
    onPickProject: () -> Unit,
    onFillPrompt: (String) -> Unit,
) {
    val c = Oc.c
    val g = Glisse.t
    val prefs = Graph.prefs
    val sessions = Graph.chats.chatsOnly(Graph.chats.sessions.collectAsState().value)
    val latestSession = remember(sessions) { sessions.firstOrNull() }
    val git = remember(dirName, prefs.currentDir) {
        !Graph.devices.isRemote && runCatching { java.io.File(Graph.paths.host(prefs.currentDir), ".git").exists() }.getOrDefault(false)
    }
    val userName = prefs.userName.trim().substringBefore(' ')
    val remoteName = Graph.devices.active()?.name

    Column(
        Modifier.fillMaxWidth().padding(horizontal = 20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        // 1. Airy Identity Focal Point (KodoRun calm centerpiece)
        if (prefs.mascotOn) {
            PixelCloud(Modifier.size(width = 84.dp, height = 60.dp), watching = typing)
        } else {
            Image(
                painterResource(R.drawable.pocket_fox_emblem),
                contentDescription = "KodoPocket",
                modifier = Modifier.size(62.dp),
            )
        }
        Spacer(Modifier.height(14.dp))
        Txt(
            when {
                code -> "/$dirName"
                userName.isNotBlank() -> "Ready, $userName"
                else -> "What shall we build?"
            },
            size = 22.sp,
            weight = FontWeight.SemiBold,
            align = TextAlign.Center,
        )
        Spacer(Modifier.height(6.dp))
        // Borderless, weightless project switcher line — zero pill clutter
        Row(
            Modifier
                .clip(CircleShape)
                .tap(scale = 0.96f, onClick = onPickProject)
                .padding(horizontal = 10.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Ico(Ic.Folder, tint = c.textDim, size = 13.5.dp)
            Spacer(Modifier.width(5.dp))
            Txt(
                if (remoteName != null) "$remoteName · $dirName" else dirName,
                size = 13.sp,
                color = c.textDim,
                family = Oc.mono,
                maxLines = 1,
                raw = true,
            )
            if (git) {
                Spacer(Modifier.width(5.dp))
                Box(Modifier.size(5.5.dp).clip(CircleShape).background(g.iosGreen))
            }
            Spacer(Modifier.width(3.dp))
            Ico(Ic.ChevronDown, tint = c.textDim.copy(alpha = 0.7f), size = 12.dp)
        }

        AnimatedVisibility(
            !typing,
            enter = fadeIn(androidx.compose.animation.core.tween(160)),
            exit = fadeOut(androidx.compose.animation.core.tween(100)),
        ) {
            // 2. Single Clean KodoRun 3-Row Starter Card (max 3 rows, plenty of empty canvas around it)
            Column(
                Modifier
                    .fillMaxWidth()
                    .widthIn(max = 500.dp)
                    .padding(top = 26.dp)
                    .glisseGlass(RoundedCornerShape(20.dp), shadowElevation = 6.dp),
            ) {
                StarterActionRow(
                    icon = Ic.Wrench,
                    accent = g.iosBlue,
                    title = "Fix failing build & tests",
                    onClick = { onFillPrompt("Run the project build or tests, diagnose errors, and apply fixes.") },
                )
                StarterHairline()
                StarterActionRow(
                    icon = Ic.Search,
                    accent = g.iosGreen,
                    title = "Explain codebase architecture",
                    onClick = { onFillPrompt("Summarize the workspace architecture, key modules, and build commands.") },
                )
                StarterHairline()
                if (latestSession != null) {
                    StarterActionRow(
                        icon = Ic.Clock,
                        accent = Color(0xFFF59E0B),
                        title = latestSession.displayTitle,
                        badge = "Resume",
                        onClick = { nav.openChat(latestSession.id) },
                    )
                } else {
                    StarterActionRow(
                        icon = Ic.Globe,
                        accent = Color(0xFF6366F1),
                        title = "Serve localhost preview",
                        onClick = { onFillPrompt("Start a local dev server and share the localhost preview URL.") },
                    )
                }
            }
        }
    }
}

@Composable
private fun StarterHairline() {
    Box(
        Modifier
            .fillMaxWidth()
            .padding(start = 54.dp)
            .height(0.6.dp)
            .background(Glisse.t.separator.copy(alpha = 0.7f)),
    )
}

@Composable
private fun StarterActionRow(
    icon: ImageVector,
    accent: Color,
    title: String,
    badge: String? = null,
    onClick: () -> Unit,
) {
    val c = Oc.c
    val g = Glisse.t
    Row(
        Modifier
            .fillMaxWidth()
            .tap(scale = 0.985f, onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(28.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(accent.copy(alpha = if (g.isDark) 0.16f else 0.11f))
                .border(0.6.dp, accent.copy(alpha = if (g.isDark) 0.30f else 0.22f), RoundedCornerShape(8.dp)),
            contentAlignment = Alignment.Center,
        ) {
            Ico(icon, tint = accent, size = 14.5.dp)
        }
        Spacer(Modifier.width(12.dp))
        Txt(title, Modifier.weight(1f), size = 14.sp, weight = FontWeight.Medium, maxLines = 1, raw = true)
        if (badge != null) {
            Spacer(Modifier.width(8.dp))
            Box(
                Modifier
                    .clip(CircleShape)
                    .background(accent.copy(alpha = if (g.isDark) 0.18f else 0.12f))
                    .padding(horizontal = 8.dp, vertical = 2.dp),
            ) {
                Txt(badge, size = 11.sp, color = accent, weight = FontWeight.SemiBold, raw = true)
            }
        }
        Spacer(Modifier.width(6.dp))
        Ico(Ic.ChevronRight, tint = c.textDim.copy(alpha = 0.65f), size = 14.dp)
    }
}
