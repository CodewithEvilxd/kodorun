package dev.kodorun.pocket.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.runtime.RuntimeState
import dev.kodorun.pocket.ui.Nav
import dev.kodorun.pocket.ui.Route
import dev.kodorun.pocket.ui.theme.Glisse
import dev.kodorun.pocket.ui.theme.Ic
import dev.kodorun.pocket.ui.theme.Oc
import dev.kodorun.pocket.ui.theme.glisseGlass

/**
 * KodoRun-matched iOS 26 Floating Liquid Glass Dock across KodoPocket's primary workspaces,
 * featuring an expanded active lens pill, compact inactive icons, bottom fade scrim, and a
 * detached trailing Workspace Tools orb.
 */
object Tabs {
    class Tab(val key: String, val label: String, val icon: ImageVector, val route: Route)

    val all get() = listOf(
        Tab("chats", "Run", Ic.Cloud, Route.Home),
        Tab("projects", "Projects", Ic.Folder, Route.Projects),
        Tab("code", "Dev", Ic.Code, Route.Code),
        Tab("runtime", "Runtime", Ic.Server, Route.Server),
        Tab("files", "Artifacts", Ic.Puzzle, Route.Artifacts),
        Tab("search", "Search", Ic.Search, Route.Recents),
        Tab("scheduled", "Scheduled", Ic.Clock2, Route.Scheduled),
        Tab("memory", "Memory", Ic.Sparkle, Route.Memory),
        Tab("reflect", "Reflect", Ic.Clock, Route.Reflect),
    )

    private fun order() = Graph.prefs.tabs.split(',').filter { it.isNotBlank() }
    fun shown(): List<Tab> { val byKey = all.associateBy { it.key }; return order().mapNotNull { byKey[it] } }
    fun toggle(key: String) { val o = order(); Graph.prefs.tabs = (if (key in o) o - key else o + key).joinToString(",") }
    fun move(key: String, by: Int) {
        val o = order().toMutableList(); val i = o.indexOf(key); val j = i + by
        if (i < 0 || j !in o.indices) return
        o.removeAt(i); o.add(j, key); Graph.prefs.tabs = o.joinToString(",")
    }

    fun of(r: Route): Tab? = shown().firstOrNull { it.route == r } ?: when (r) {
        is Route.Chat -> shown().firstOrNull { it.key == "chats" }
        Route.NewCode -> shown().firstOrNull { it.key == "code" }
        else -> null
    }

    /** Routes reachable from the trailing Tools island where the dock stays floating cleanly. */
    private val EXTRA_DOCK_ROUTES: Set<Route> = setOf(
        Route.Artifacts,
        Route.Recents,
        Route.Scheduled,
        Route.Reflect,
        Route.Settings,
        Route.Usage,
        Route.Memory,
    )

    fun showOn(r: Route): Boolean {
        val p = Graph.prefs
        if (!p.tabBar || shown().size < 2) return false
        if (r is Route.Chat) return p.tabsInChat
        return of(r) != null || r in EXTRA_DOCK_ROUTES
    }
}

@Composable
fun TabBar(nav: Nav) {
    val c = Oc.c
    val g = Glisse.t
    val haptic = rememberHaptic()
    val shownTabs = Tabs.shown()
    if (shownTabs.isEmpty()) return
    val active = Tabs.of(nav.current)?.key
    val isExtraActive = active == null && Tabs.showOn(nav.current)
    val activeIndex = shownTabs.indexOfFirst { it.key == active }
    val rt by Graph.runtime.state.collectAsState()
    val rtDot = when (rt) {
        is RuntimeState.Running -> g.iosGreen
        is RuntimeState.Starting -> c.warn
        is RuntimeState.Crashed -> g.iosRed
        else -> c.textDim
    }
    var toolsOpen by remember { mutableStateOf(false) }

    val capsuleH = 56.dp
    val dockShape = if (Oc.terminal) RoundedCornerShape(0.dp) else RoundedCornerShape(28.dp)
    val lensShape = if (Oc.terminal) RoundedCornerShape(0.dp) else RoundedCornerShape(23.dp)
    val orbShape = if (Oc.terminal) RoundedCornerShape(0.dp) else CircleShape

    val activeLensFill = if (Oc.terminal) c.surfaceHigh else if (g.isDark) Color.White.copy(alpha = 0.14f) else g.iosBlue.copy(alpha = 0.11f)
    val activeLensBorder = if (Oc.terminal) c.border else if (g.isDark) Color.White.copy(alpha = 0.20f) else g.iosBlue.copy(alpha = 0.22f)
    val activeContentTint = if (g.isDark) Color.White else g.iosBlue

    Box(
        Modifier
            .fillMaxWidth()
            .background(
                Brush.verticalGradient(
                    0f to c.bg.copy(alpha = 0f),
                    0.38f to c.bg.copy(alpha = 0.72f),
                    1f to c.bg.copy(alpha = 0.96f),
                ),
            )
            .navigationBarsPadding()
            .padding(start = 14.dp, end = 14.dp, top = 6.dp, bottom = 10.dp),
    ) {
        Row(
            Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            // Main Floating iOS 26 / KodoRun Liquid Glass Pill Capsule
            BoxWithConstraints(
                Modifier
                    .weight(1f)
                    .height(capsuleH)
                    .glisseGlass(shape = dockShape, elevated = true, shadowElevation = 14.dp)
                    .padding(horizontal = 5.dp, vertical = 5.dp),
            ) {
                val n = shownTabs.size.coerceAtLeast(1)
                val hasActive = activeIndex >= 0
                val activeW = if (!hasActive || n == 1) maxWidth / n else (maxWidth * 0.40f).coerceIn(88.dp, 144.dp)
                val inactiveW = if (!hasActive || n <= 1) maxWidth / n else (maxWidth - activeW) / (n - 1)
                val targetX = if (hasActive) inactiveW * activeIndex else 0.dp
                val lensX by animateDpAsState(
                    targetValue = targetX,
                    animationSpec = spring(dampingRatio = 0.78f, stiffness = 420f),
                    label = "dockLens",
                )

                if (hasActive) {
                    Box(
                        Modifier
                            .offset(x = lensX)
                            .width(activeW)
                            .height(capsuleH - 10.dp)
                            .shadow(4.dp, lensShape, ambientColor = g.shadowAmbient, spotColor = g.shadowSpot)
                            .clip(lensShape)
                            .background(activeLensFill)
                            .border(0.8.dp, activeLensBorder, lensShape),
                    )
                }

                Row(
                    Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    shownTabs.forEach { t ->
                        val on = t.key == active
                        val slotW = if (on) activeW else inactiveW
                        val tint by animateColorAsState(if (on) activeContentTint else c.textDim, tween(150), label = "tabTint")
                        Box(
                            Modifier
                                .width(slotW)
                                .height(capsuleH - 10.dp)
                                .clip(lensShape)
                                .tap(scale = 0.94f) { haptic(); if (!on || nav.current != t.route) nav.root(t.route) },
                            contentAlignment = Alignment.Center,
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.Center,
                                modifier = Modifier.padding(horizontal = if (on) 8.dp else 0.dp),
                            ) {
                                Box {
                                    Ico(t.icon, tint = tint, size = if (on) 18.dp else 20.dp, contentDescription = t.label)
                                    if (t.key == "runtime") {
                                        Box(
                                            Modifier
                                                .align(Alignment.TopEnd)
                                                .offset(x = 4.dp, y = (-2).dp)
                                                .size(7.dp)
                                                .clip(CircleShape)
                                                .background(rtDot)
                                                .border(1.dp, c.surface, CircleShape),
                                        )
                                    }
                                }
                                if (on) {
                                    Spacer(Modifier.width(6.dp))
                                    Txt(
                                        t.label,
                                        size = 12.5.sp,
                                        color = tint,
                                        weight = FontWeight.SemiBold,
                                        maxLines = 1,
                                        raw = true,
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Detached iOS 26 Trailing Liquid-Glass Workspace Tools Island
            Box(
                Modifier
                    .size(capsuleH)
                    .glisseGlass(
                        shape = orbShape,
                        elevated = true,
                        shadowElevation = 14.dp,
                        tint = if (isExtraActive || toolsOpen) {
                            if (g.isDark) Color(0xFF2B2D36).copy(alpha = 0.95f) else Color.White
                        } else null,
                    )
                    .then(
                        if (isExtraActive || toolsOpen) Modifier.border(1.dp, g.iosBlue.copy(alpha = 0.45f), orbShape)
                        else Modifier,
                    )
                    .tap(scale = 0.92f) { haptic(); toolsOpen = true },
                contentAlignment = Alignment.Center,
            ) {
                Ico(
                    Ic.Puzzle,
                    tint = if (isExtraActive || toolsOpen) g.iosBlue else c.text,
                    size = 20.dp,
                    contentDescription = "Workspace tools",
                )
            }
        }
    }

    if (toolsOpen) {
        WorkspaceToolsSheet(nav = nav, onDismiss = { toolsOpen = false })
    }
}

@Composable
private fun WorkspaceToolsSheet(nav: Nav, onDismiss: () -> Unit) {
    val g = Glisse.t
    val providers by Graph.catalog.providers.collectAsState()
    fun open(r: Route, root: Boolean = false) {
        onDismiss()
        if (root) nav.root(r) else nav.push(r)
    }

    OcSheet(onDismiss = onDismiss, title = "Workspace tools", skipHalf = false) {
        Column(
            Modifier
                .verticalScroll(rememberScrollState())
                .padding(bottom = 24.dp),
        ) {
            SectionLabel("AI & Automation", Modifier.padding(top = 6.dp))
            SettingsGroup {
                SettingsRow(
                    "AI Agents & Keys",
                    subtitle = if (providers.isEmpty()) "OpenAI, Gemini, Antigravity, Claude & keys" else "${providers.size} active provider${if (providers.size == 1) "" else "s"}",
                    icon = Ic.Key,
                    onClick = { open(Route.Providers) },
                )
                SettingsRow("Memory Graph", subtitle = "Saved preferences, project context & notes", icon = Ic.Sparkle, onClick = { open(Route.Memory) })
                SettingsRow("Skills", subtitle = "Reusable prompts & slash commands", icon = Ic.Scroll, onClick = { open(Route.Skills) })
                SettingsRow("Sub-agents", subtitle = "Helper models & orchestration team", icon = Ic.Users, onClick = { open(Route.Team) })
                SettingsRow("MCP Connectors", subtitle = "External tools & servers", icon = Ic.Puzzle, onClick = { open(Route.Connectors) })
            }

            SectionLabel("Files & System")
            SettingsGroup {
                SettingsRow("Artifacts", subtitle = "Files edited or created by agents", icon = Ic.File, onClick = { open(Route.Artifacts, root = true) })
                SettingsRow("Recents & Search", subtitle = "All chats, projects & memory search", icon = Ic.Search, onClick = { open(Route.Recents, root = true) })
                SettingsRow("Scheduled tasks", subtitle = "Automated recurring prompts", icon = Ic.Clock2, onClick = { open(Route.Scheduled, root = true) })
                SettingsRow("Usage & Limits", subtitle = "Token & cost tracking windows", icon = Ic.Chart, onClick = { open(Route.Usage) })
                SettingsRow("Reflect", subtitle = "Weekly & monthly activity insights", icon = Ic.Clock, onClick = { open(Route.Reflect, root = true) })
                SettingsRow("Pocket Fox", subtitle = "Companion lounge & mini-games", icon = Ic.Cloud, onClick = { open(Route.Mascot) })
                SettingsRow("Settings", subtitle = "Appearance, runtime & layout controls", icon = Ic.Sliders, onClick = { open(Route.Settings, root = true) })
            }
            Spacer(Modifier.height(8.dp))
        }
    }
}
