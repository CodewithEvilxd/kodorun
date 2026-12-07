package dev.kodorun.pocket.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.api.Session
import dev.kodorun.pocket.data.ChatKind
import dev.kodorun.pocket.runtime.RuntimeState
import dev.kodorun.pocket.ui.Nav
import dev.kodorun.pocket.ui.Route
import dev.kodorun.pocket.ui.components.Ico
import dev.kodorun.pocket.ui.components.SettingsGroup
import dev.kodorun.pocket.ui.components.SettingsRow
import dev.kodorun.pocket.ui.components.Txt
import dev.kodorun.pocket.ui.components.WorkDot
import dev.kodorun.pocket.ui.components.tap
import dev.kodorun.pocket.ui.theme.Glisse
import dev.kodorun.pocket.ui.theme.Ic
import dev.kodorun.pocket.ui.theme.Oc
import dev.kodorun.pocket.ui.theme.glisseGlass
import dev.kodorun.pocket.ui.theme.rememberMotionEnabled

/**
 * Organized KodoRun-style slide-over workspace drawer:
 * - Studio identity card with live Ubuntu runtime badge & settings trigger
 * - 4-tile Quick Workspace grid (Agents, Artifacts, Memory, Usage)
 * - Collapsible "Workspace & tools" accordion (keeps full tool list 1 tap away without cluttering)
 * - Grouped Recent sessions inside clean iOS inset cards visible immediately on open
 */
@Composable
fun PocketDrawer(nav: Nav, shown: Boolean, close: () -> Unit) {
    val c = Oc.c
    val g = Glisse.t
    val prefs = Graph.prefs
    val rt by Graph.runtime.state.collectAsState()
    val sessions = Graph.chats.chatsOnly(Graph.chats.sessions.collectAsState().value)
    val statuses by Graph.chats.statuses.collectAsState()
    val loaded = Graph.chats.loaded.collectAsState().value
    val pinnedIds = prefs.pinnedSet()
    val pinned = if (prefs.drawerPinned) sessions.filter { it.id in pinnedIds } else emptyList()
    val recent = sessions.filter { !prefs.drawerPinned || it.id !in pinnedIds }.let { l -> prefs.drawerRecent.toIntOrNull()?.let { l.take(it) } ?: l }
    fun go(r: Route) { close(); nav.root(r) }
    val navBar = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()

    // Quick grid covers the 4 primary destinations; remaining DrawerSections collapse neatly underneath.
    val quickKeys = setOf("providers", "artifacts", "memory", "usage", "settings")
    val extraSections = DrawerSections.shown().filter { it.key !in quickKeys }
    var toolsExpanded by remember { mutableStateOf(false) }

    Box(Modifier.fillMaxSize().background(c.bg)) {
        androidx.compose.runtime.key(prefs.group()) {
            LazyColumn(
                Modifier.fillMaxSize().statusBarsPadding(),
                contentPadding = PaddingValues(top = 12.dp, bottom = 104.dp + navBar),
            ) {
                // 1. Unified Studio Identity Capsule (KodoRun DrawerContent header style)
                if (prefs.drawerHeader) item {
                    val (rtLabel, rtColor) = when (val s = rt) {
                        is RuntimeState.Running -> "Ubuntu · v${s.version}" to g.iosGreen
                        is RuntimeState.Starting -> "Starting Ubuntu…" to c.warn
                        is RuntimeState.Crashed -> "Stopped · tap" to g.iosRed
                        else -> "Offline · tap" to c.textDim
                    }
                    Row(
                        Modifier
                            .padding(horizontal = 16.dp)
                            .fillMaxWidth()
                            .glisseGlass(RoundedCornerShape(20.dp), shadowElevation = 6.dp)
                            .padding(horizontal = 12.dp, vertical = 10.dp)
                            .rise(0, shown),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(Modifier.size(40.dp).glisseGlass(CircleShape, shadowElevation = 2.dp)) {
                            Avatar(40.dp) { go(Route.Profile) }
                        }
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Txt(
                                prefs.userName.ifBlank { "KodoPocket" },
                                size = 16.sp,
                                weight = FontWeight.SemiBold,
                                maxLines = 1,
                                raw = true,
                            )
                            Row(
                                Modifier
                                    .padding(top = 2.dp)
                                    .clip(CircleShape)
                                    .tap(scale = 0.96f) { go(Route.Server) },
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Box(Modifier.size(6.5.dp).clip(CircleShape).background(rtColor))
                                Spacer(Modifier.width(5.dp))
                                Txt(rtLabel, size = 11.5.sp, color = c.textDim, family = Oc.mono, maxLines = 1, raw = true)
                            }
                        }
                        LineButton(Ic.Sliders, "Settings") { go(Route.Settings) }
                    }
                }

                // 2. Clean 4-Tile Quick Workspace Shortcuts
                item {
                    Row(
                        Modifier
                            .padding(horizontal = 16.dp, vertical = 12.dp)
                            .fillMaxWidth()
                            .rise(1, shown),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        QuickDrawerTile(Ic.Key, "Agents", g.iosBlue, Modifier.weight(1f)) { close(); nav.push(Route.Providers) }
                        QuickDrawerTile(Ic.File, "Artifacts", g.iosGreen, Modifier.weight(1f)) { go(Route.Artifacts) }
                        QuickDrawerTile(Ic.Sparkle, "Memory", Color(0xFF8B5CF6), Modifier.weight(1f)) { close(); nav.push(Route.Memory) }
                        QuickDrawerTile(Ic.Chart, "Usage", Color(0xFFF59E0B), Modifier.weight(1f)) { close(); nav.push(Route.Usage) }
                    }
                }

                // 3. Collapsible "All workspace tools" Accordion (replaces cluttered 10-row list)
                if (extraSections.isNotEmpty()) item {
                    Column(Modifier.padding(horizontal = 16.dp).fillMaxWidth().rise(2, shown)) {
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .glisseGlass(RoundedCornerShape(14.dp), shadowElevation = 3.dp)
                                .tap(scale = 0.985f) { toolsExpanded = !toolsExpanded }
                                .padding(horizontal = 14.dp, vertical = 11.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(
                                Modifier.size(28.dp).clip(RoundedCornerShape(8.dp))
                                    .background(g.iosBlue.copy(alpha = if (g.isDark) 0.16f else 0.11f)),
                                contentAlignment = Alignment.Center,
                            ) { Ico(Ic.Puzzle, tint = g.iosBlue, size = 15.dp) }
                            Spacer(Modifier.width(10.dp))
                            Txt("More tools", size = 14.sp, weight = FontWeight.Medium, modifier = Modifier.weight(1f))
                            Txt("${extraSections.size}", size = 12.sp, color = c.textDim, family = Oc.mono, raw = true)
                            Spacer(Modifier.width(6.dp))
                            Ico(
                                if (toolsExpanded) Ic.ChevronDown else Ic.ChevronRight,
                                tint = c.textDim,
                                size = 16.dp,
                            )
                        }
                        AnimatedVisibility(
                            visible = toolsExpanded,
                            enter = expandVertically(tween(180)) + fadeIn(tween(140)),
                            exit = shrinkVertically(tween(150)) + fadeOut(tween(100)),
                        ) {
                            Box(Modifier.padding(top = 8.dp)) {
                                SettingsGroup(Modifier.padding(horizontal = 0.dp)) {
                                    extraSections.forEach { s ->
                                        SettingsRow(s.label, icon = s.icon, onClick = { go(s.route) })
                                    }
                                }
                            }
                        }
                    }
                }

                // 4. Grouped Recent Sessions Immediately Visible Inside Inset Cards
                if (pinned.isNotEmpty()) {
                    item { Label("Pinned", Modifier.rise(3, shown)) }
                    item(key = "grp-pinned") {
                        SessionGroupCard(pinned, statuses, nav, close, Modifier.rise(4, shown))
                    }
                }
                if (!loaded && recent.isEmpty() && pinned.isEmpty()) {
                    item { dev.kodorun.pocket.ui.components.Skeleton(Modifier.padding(horizontal = 20.dp, vertical = 14.dp), lines = 4, height = 16.dp) }
                } else if (prefs.group() != "none") {
                    val needIds = (Graph.chats.questions.value.map { it.sessionID } + Graph.chats.permissions.value.map { it.sessionID }).toSet()
                    listGroups(recent, prefs.group(), statuses.keys, needIds, Graph.chats.doneUnseen.value).forEachIndexed { idx, (label, list) ->
                        item(key = "h$label") { Label(label, Modifier.rise(3 + idx, shown)) }
                        item(key = "card-$label") {
                            SessionGroupCard(list, statuses, nav, close, Modifier.rise(4 + idx, shown))
                        }
                    }
                } else if (recent.isNotEmpty()) {
                    item { Label("Recents", Modifier.rise(3, shown)) }
                    item(key = "grp-recent") {
                        SessionGroupCard(recent, statuses, nav, close, Modifier.rise(4, shown))
                    }
                }
                if (loaded && recent.isEmpty() && pinned.isEmpty()) {
                    item { Txt("No sessions yet — start one below", Modifier.padding(horizontal = 24.dp, vertical = 14.dp), size = 14.sp, color = c.textDim) }
                }
            }
        }

        // Clean Bottom Search & Compose Dock
        Row(
            Modifier.align(Alignment.BottomCenter).fillMaxWidth()
                .background(Brush.verticalGradient(0f to c.bg.copy(alpha = 0f), 0.42f to c.bg, 1f to c.bg))
                .navigationBarsPadding()
                .padding(start = 16.dp, end = 16.dp, top = 36.dp, bottom = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (prefs.drawerSearch) {
                Row(
                    Modifier.weight(1f).height(48.dp).glisseGlass(CircleShape, field = true, shadowElevation = 6.dp)
                        .tap(scale = 0.98f) { SearchHandoff.pending = true; go(Route.Recents) }.padding(horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) { Ico(Ic.Search, tint = c.textDim, size = 18.dp); Spacer(Modifier.width(10.dp)); Txt("Search chats", size = 15.sp, color = c.textDim) }
                Spacer(Modifier.width(10.dp))
            } else Spacer(Modifier.weight(1f))
            Row(
                Modifier.height(48.dp).clip(CircleShape).background(g.iosBlue).tap { go(Route.Home) }.padding(horizontal = if (prefs.drawerSearch) 15.dp else 18.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Ico(Ic.Edit, tint = Color.White, size = 19.dp)
                if (!prefs.drawerSearch) { Spacer(Modifier.width(8.dp)); Txt("New chat", size = 15.sp, color = Color.White, weight = FontWeight.SemiBold) }
            }
        }
    }
}

@Composable
private fun QuickDrawerTile(
    icon: ImageVector,
    label: String,
    accent: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    val g = Glisse.t
    Column(
        modifier
            .glisseGlass(RoundedCornerShape(16.dp), shadowElevation = 4.dp)
            .tap(scale = 0.95f, onClick = onClick)
            .padding(vertical = 10.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            Modifier.size(30.dp).clip(RoundedCornerShape(9.dp))
                .background(accent.copy(alpha = if (g.isDark) 0.16f else 0.11f)),
            contentAlignment = Alignment.Center,
        ) {
            Ico(icon, tint = accent, size = 16.dp)
        }
        Spacer(Modifier.height(5.dp))
        Txt(label, size = 11.5.sp, weight = FontWeight.Medium, maxLines = 1, raw = true)
    }
}

@Composable
private fun SessionGroupCard(
    sessions: List<Session>,
    statuses: Map<String, String>,
    nav: Nav,
    close: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val g = Glisse.t
    Column(
        modifier
            .padding(horizontal = 16.dp)
            .fillMaxWidth()
            .glisseGlass(RoundedCornerShape(18.dp), shadowElevation = 4.dp),
    ) {
        sessions.forEachIndexed { idx, s ->
            if (idx > 0) {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .padding(start = if (Graph.prefs.drawerChatIcons) 46.dp else 16.dp)
                        .height(0.6.dp)
                        .background(g.separator.copy(alpha = 0.6f)),
                )
            }
            ChatLine(s, statuses[s.id], nav, close)
        }
    }
}

/** A row rises 8 dp into place and fades in when the menu opens; the first eight go one after another. */
private fun Modifier.rise(index: Int, shown: Boolean): Modifier = composed {
    if (!rememberMotionEnabled()) return@composed this
    val p by animateFloatAsState(
        if (shown) 1f else 0f,
        if (shown) tween(140, delayMillis = 18 * index.coerceAtMost(8), easing = FastOutSlowInEasing) else tween(0),
        label = "rise",
    )
    val dy = with(LocalDensity.current) { 8.dp.toPx() }
    graphicsLayer { alpha = p; translationY = (1f - p) * dy }
}

@Composable
private fun Label(text: String, modifier: Modifier = Modifier) =
    Txt(
        text,
        modifier.padding(start = 22.dp, top = 16.dp, bottom = 6.dp),
        size = 12.5.sp,
        color = Oc.c.textDim,
        weight = FontWeight.SemiBold,
    )

/** A round button outlined with Glisse glass. */
@Composable
private fun LineButton(icon: ImageVector, description: String, onClick: () -> Unit) {
    val c = Oc.c
    Box(Modifier.size(40.dp).glisseGlass(CircleShape, shadowElevation = 3.dp).tap(onClick = onClick), contentAlignment = Alignment.Center) {
        Ico(icon, tint = c.text, size = 18.dp, contentDescription = description)
    }
}

@Composable
private fun ChatLine(s: Session, status: String?, nav: Nav, close: () -> Unit) {
    val c = Oc.c
    val g = Glisse.t
    var actions by remember { mutableStateOf(false) }
    val current = (nav.current as? Route.Chat)?.id == s.id
    val needs = Graph.chats.questions.collectAsState().value.any { it.sessionID == s.id } || Graph.chats.permissions.collectAsState().value.any { it.sessionID == s.id }
    Row(
        Modifier
            .fillMaxWidth()
            .background(if (current || actions) g.iosBlue.copy(alpha = if (g.isDark) 0.14f else 0.10f) else Color.Transparent)
            .tap(scale = 0.99f, onLongClick = { actions = true }) { close(); nav.openChat(s.id) }
            .padding(horizontal = 14.dp, vertical = if (Graph.prefs.drawerCompact) 10.dp else 13.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Start,
    ) {
        SessionActionsMenu(s, actions) { actions = false }
        if (Graph.prefs.drawerChatIcons) {
            Ico(
                when (ChatKind.of(s)) {
                    ChatKind.Code -> Ic.Code
                    ChatKind.Task -> Ic.ListCheck
                    ChatKind.Research -> Ic.Globe
                    ChatKind.Writing -> Ic.Edit
                    ChatKind.Talk -> Ic.Chat
                },
                tint = if (current) g.iosBlue else c.textDim,
                size = 17.dp,
            )
            Spacer(Modifier.width(12.dp))
        }
        Txt(
            s.displayTitle,
            Modifier.weight(1f),
            size = 15.sp,
            color = if (current) g.iosBlue else c.text,
            weight = if (current) FontWeight.SemiBold else FontWeight.Normal,
            maxLines = 1,
            raw = true,
        )
        val all = Graph.chats.allSessions.collectAsState().value
        val helpers = remember(all, s.id) { all.values.count { it.parentID == s.id } }
        if (helpers > 0 && Graph.prefs.drawerHelpers) {
            Spacer(Modifier.width(8.dp))
            Row(Modifier.clip(CircleShape).border(0.8.dp, c.border, CircleShape).padding(horizontal = 7.dp, vertical = 2.dp), verticalAlignment = Alignment.CenterVertically) {
                Ico(Ic.Users, tint = c.textDim, size = 11.dp); Spacer(Modifier.width(3.dp))
                Txt("$helpers", size = 11.sp, color = c.textDim)
            }
        }
        val done = s.id in Graph.chats.doneUnseen.collectAsState().value
        if (Graph.prefs.drawerStatus && (needs || status != null || done)) {
            Spacer(Modifier.width(10.dp))
            if (needs) Box(Modifier.size(8.dp).clip(CircleShape).background(g.iosBlue))
            else WorkDot(working = status != null && !done, size = 8.dp)
        } else if (current) {
            Spacer(Modifier.width(10.dp))
            Box(Modifier.size(7.dp).clip(CircleShape).background(g.iosBlue))
        }
    }
}
