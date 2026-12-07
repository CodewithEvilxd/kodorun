package dev.kodorun.pocket.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.data.ChatKind
import dev.kodorun.pocket.data.Reflect
import dev.kodorun.pocket.ui.Nav
import dev.kodorun.pocket.ui.components.FloatItem
import dev.kodorun.pocket.ui.components.FloatMenu
import dev.kodorun.pocket.ui.components.Ico
import dev.kodorun.pocket.ui.components.KodoRootHeader
import dev.kodorun.pocket.ui.components.LocalBottomDockHeight
import dev.kodorun.pocket.ui.components.Pill
import dev.kodorun.pocket.ui.components.SectionLabel
import dev.kodorun.pocket.ui.components.Txt
import dev.kodorun.pocket.ui.components.tap
import dev.kodorun.pocket.ui.theme.Ic
import dev.kodorun.pocket.ui.theme.Oc
import dev.kodorun.pocket.ui.theme.screenBackdrop
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.text.font.FontWeight
import kotlinx.coroutines.launch

private val WEEKDAYS = mapOf(1 to "Sunday", 2 to "Monday", 3 to "Tuesday", 4 to "Wednesday", 5 to "Thursday", 6 to "Friday", 7 to "Saturday")
private val PERIODS = listOf("week" to "Past week", "month" to "Past month", "year" to "Past year")

/** Reflect: your time with KodoPocket over a week, a month or a year, from the chat list on the phone. */
@Composable
fun ReflectScreen(nav: Nav, onMenu: () -> Unit) {
    val c = Oc.c
    val prefs = Graph.prefs
    val ctx = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    val all by Graph.chats.allSessions.collectAsState()
    val period = prefs.reflectPeriod
    val s = remember(all, period) { Reflect.of(all.values, period) }
    var pick by remember { mutableStateOf(false) }
    var asking by remember { mutableStateOf(false) }
    val dockPad = LocalBottomDockHeight.current
    Column(Modifier.fillMaxSize().screenBackdrop("Reflect")) {
        KodoRootHeader(
            title = "Reflect",
            onMenu = onMenu,
            showRuntimeStatus = false,
            rightActions = {
                Box {
                    Row(
                        Modifier.clip(CircleShape).tap(scale = 0.96f) { pick = true }.padding(horizontal = 6.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Txt(PERIODS.first { it.first == period }.second, size = 12.5.sp, weight = FontWeight.Medium)
                        Spacer(Modifier.width(4.dp))
                        Ico(Ic.ChevronDown, tint = c.textDim, size = 13.dp)
                    }
                    if (pick) FloatMenu({ pick = false }, PERIODS.map { (k, l) -> FloatItem(l, selected = k == period) { prefs.reflectPeriod = k } }, alignEnd = true)
                }
            },
        )
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).navigationBarsPadding().padding(bottom = 32.dp + dockPad)) {
            if (s.total == 0) {
                Txt("No chats in this time yet. Come back after a few.", Modifier.padding(24.dp), size = 16.sp, color = c.textDim)
                return@Column
            }
            SectionLabel("Your time with KodoPocket")
            Row(Modifier.padding(horizontal = 20.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                Stat(s.topWeekday?.let { WEEKDAYS[it] } ?: "—", "Most active day", Modifier.weight(1f))
                Stat(s.peakHour?.let { "%02d:00".format(it) } ?: "—", "Peak hour", Modifier.weight(1f))
                Stat("${s.total}", "Chats", Modifier.weight(1f))
            }
            Spacer(Modifier.height(18.dp))
            Row(Modifier.padding(horizontal = 20.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                Stat("${s.activeDays} / ${s.days}", "Days with KodoPocket", Modifier.weight(1f))
                Stat("${s.longestStreak}", "Longest streak", Modifier.weight(1f))
                Spacer(Modifier.weight(1f))
            }
            SectionLabel("Chats per day")
            Chart(s.perDay, Modifier.padding(horizontal = 20.dp).fillMaxWidth().height(120.dp))
            if (s.kinds.isNotEmpty()) {
                SectionLabel("What about")
                val max = s.kinds.maxOf { it.second }.coerceAtLeast(1)
                Column(Modifier.padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    s.kinds.forEach { (k, n) -> Bar(kindLabel(k), n, n.toFloat() / max) }
                }
            }
            if (s.projects.isNotEmpty()) {
                SectionLabel("Folders")
                val max = s.projects.maxOf { it.second }.coerceAtLeast(1)
                Column(Modifier.padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    s.projects.forEach { (name, n) -> Bar(name, n, n.toFloat() / max) }
                }
            }
            Spacer(Modifier.height(28.dp))
            Txt("KodoPocket can put this into words: it starts a chat with these numbers and your chat names.", Modifier.padding(horizontal = 24.dp), size = 14.sp, color = c.textDim, lineHeight = 20.sp)
            Spacer(Modifier.height(12.dp))
            Box(Modifier.padding(horizontal = 20.dp)) {
                Pill(if (asking) "Starting…" else "Write my summary", {
                    if (asking) return@Pill
                    asking = true
                    scope.launch {
                        runCatching {
                            val chat = Graph.chats.createSession(dev.kodorun.pocket.data.CHAT_DIR)
                            Graph.chats.send(ctx, chat.id, Reflect.prompt(s, period), emptyList())
                            nav.openChat(chat.id)
                        }.onFailure { Graph.chats.toasts.tryEmit(it.message ?: "Couldn't start the chat") }
                        asking = false
                    }
                }, icon = Ic.Sparkle)
            }
        }
    }
}

private fun kindLabel(k: ChatKind) = when (k) {
    ChatKind.Code -> "Code"; ChatKind.Task -> "Tasks"; ChatKind.Research -> "Research"; ChatKind.Writing -> "Writing"; ChatKind.Talk -> "Talk"
}

@Composable
private fun Stat(value: String, label: String, modifier: Modifier) {
    Column(modifier) {
        Txt(value, size = 20.sp, maxLines = 1)
        Txt(label, size = 13.sp, color = Oc.c.textDim, maxLines = 2)
    }
}

@Composable
private fun Bar(label: String, n: Int, k: Float) {
    val c = Oc.c
    Column {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Txt(label, Modifier.weight(1f), size = 15.sp, maxLines = 1)
            Txt("$n", size = 14.sp, color = c.textDim)
        }
        Spacer(Modifier.height(6.dp))
        Box(Modifier.fillMaxWidth().height(2.dp).background(c.border)) {
            Box(Modifier.fillMaxWidth(k.coerceIn(0.02f, 1f)).height(2.dp).background(c.text))
        }
    }
}

/** A plain line over the days (a year is drawn by weeks), with the baseline; no fill, no glow. */
@Composable
private fun Chart(perDay: IntArray, modifier: Modifier) {
    val c = Oc.c
    val pts = if (perDay.size > 60) perDay.toList().chunked(7).map { it.sum() } else perDay.toList()
    Canvas(modifier) {
        val max = (pts.maxOrNull() ?: 0).coerceAtLeast(1)
        val step = if (pts.size > 1) size.width / (pts.size - 1) else size.width
        drawLine(c.border, Offset(0f, size.height), Offset(size.width, size.height), 1.dp.toPx())
        val path = Path()
        pts.forEachIndexed { i, v ->
            val x = i * step; val y = size.height - size.height * v / max
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        drawPath(path, c.text, style = Stroke(1.5.dp.toPx()))
    }
}
