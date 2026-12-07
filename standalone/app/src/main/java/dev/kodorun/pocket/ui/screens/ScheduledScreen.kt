package dev.kodorun.pocket.ui.screens

import dev.kodorun.pocket.ui.theme.screenBackdrop
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.data.ScheduledTask
import dev.kodorun.pocket.data.Scheduler
import dev.kodorun.pocket.ui.Nav
import dev.kodorun.pocket.ui.components.EmptyState
import dev.kodorun.pocket.ui.components.KodoHeaderIconBtn
import dev.kodorun.pocket.ui.components.KodoRootHeader
import dev.kodorun.pocket.ui.components.LocalBottomDockHeight
import dev.kodorun.pocket.ui.components.OcSheet
import dev.kodorun.pocket.ui.components.OcSwitch
import dev.kodorun.pocket.ui.components.OcTextField
import dev.kodorun.pocket.ui.components.Pill
import dev.kodorun.pocket.ui.components.Segmented
import dev.kodorun.pocket.ui.components.SmallButton
import dev.kodorun.pocket.ui.components.Txt
import dev.kodorun.pocket.ui.components.tap
import dev.kodorun.pocket.ui.theme.Ic
import dev.kodorun.pocket.ui.theme.Oc
import dev.kodorun.pocket.ui.theme.glisseGlass
import androidx.compose.foundation.layout.navigationBarsPadding

/** The Scheduled tasks tab: a prompt at a set time creates a new session. */
@Composable
fun ScheduledScreen(nav: Nav, onMenu: () -> Unit) {
    val c = Oc.c
    val ctx = LocalContext.current
    val tasks by Scheduler.tasks.collectAsState()
    var edit by remember { mutableStateOf<ScheduledTask?>(null) }
    var creating by remember { mutableStateOf(false) }

    val dockPad = LocalBottomDockHeight.current
    Box(Modifier.fillMaxSize().screenBackdrop("ScheduledScreen1")) {
        Column(Modifier.fillMaxSize()) {
            KodoRootHeader(
                title = "Scheduled",
                onMenu = onMenu,
                onRuntimeClick = { nav.push(dev.kodorun.pocket.ui.Route.Server) },
                rightActions = {
                    KodoHeaderIconBtn(Ic.Plus, { creating = true }, contentDescription = "New task")
                },
            )
            if (tasks.isEmpty()) {
                Box(Modifier.weight(1f).fillMaxWidth().padding(bottom = 36.dp + dockPad), contentAlignment = Alignment.Center) {
                    EmptyState(Ic.Clock2, "No scheduled tasks yet", "Tap + above to run a prompt on a recurring schedule.")
                }
            } else LazyColumn(
                modifier = Modifier.weight(1f).navigationBarsPadding(),
                contentPadding = PaddingValues(16.dp, 8.dp, 16.dp, 36.dp + dockPad),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(tasks, key = { it.id }) { t ->
                    Row(
                        Modifier.fillMaxWidth().glisseGlass(Oc.round(22.dp), shadowElevation = 4.dp)
                            .tap(scale = 0.985f) { edit = t }.padding(18.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(Modifier.weight(1f)) {
                            Txt(t.title, size = 17.sp, weight = androidx.compose.ui.text.font.FontWeight.SemiBold, maxLines = 1, raw = true)
                            Spacer(Modifier.height(4.dp))
                            Txt("%02d:%02d · %s".format(t.hour, t.minute, when (t.repeat) { "daily" -> "every day"; "weekly" -> "every week"; else -> "once" }), size = 14.sp, color = c.textDim)
                        }
                        OcSwitch(t.enabled) { Scheduler.upsert(ctx, t.copy(enabled = it)) }
                    }
                }
                item {
                    Txt("Tasks run while KodoPocket and the local server stay active.", Modifier.padding(horizontal = 8.dp, vertical = 8.dp), size = 13.sp, color = c.textDim)
                }
            }
        }
    }
    if (creating) TaskSheet(null) { creating = false }
    edit?.let { t -> TaskSheet(t) { edit = null } }
}

@Composable
private fun TaskSheet(task: ScheduledTask?, onDismiss: () -> Unit) {
    val ctx = LocalContext.current
    var title by remember { mutableStateOf(task?.title ?: "") }
    var prompt by remember { mutableStateOf(task?.prompt ?: "") }
    var hour by remember { mutableStateOf((task?.hour ?: 9).toString()) }
    var minute by remember { mutableStateOf((task?.minute ?: 0).toString().padStart(2, '0')) }
    var repeat by remember { mutableStateOf(task?.repeat ?: "daily") }
    OcSheet(onDismiss, if (task == null) "New task" else "Edit task", skipHalf = false) {
        Column(Modifier.padding(horizontal = 20.dp).padding(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            OcTextField(title, { title = it }, placeholder = "Name")
            OcTextField(prompt, { prompt = it }, placeholder = "What should OpenCode do?", singleLine = false, minLines = 3)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Txt("Time", Modifier.weight(1f), size = 17.sp)
                OcTextField(hour, { hour = it.filter(Char::isDigit).take(2) }, Modifier.width(70.dp))
                Txt(" : ", size = 20.sp)
                OcTextField(minute, { minute = it.filter(Char::isDigit).take(2) }, Modifier.width(70.dp))
            }
            Segmented(listOf("once" to "Once", "daily" to "Daily", "weekly" to "Weekly"), repeat, { repeat = it }, Modifier.fillMaxWidth())
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                if (task != null) SmallButton("Delete", { Scheduler.remove(ctx, task.id); onDismiss() }, danger = true)
                Spacer(Modifier.weight(1f))
                SmallButton("Save", {
                    if (prompt.isBlank()) return@SmallButton
                    Scheduler.upsert(ctx, ScheduledTask(
                        task?.id ?: java.util.UUID.randomUUID().toString().take(8), title.ifBlank { prompt.take(30) }, prompt.trim(),
                        (if (Graph.devices.isRemote) Graph.prefs.currentDir else dev.kodorun.pocket.data.CHAT_DIR), (hour.toIntOrNull() ?: 9).coerceIn(0, 23), (minute.toIntOrNull() ?: 0).coerceIn(0, 59), repeat,
                    ))
                    onDismiss()
                }, filled = true)
            }
        }
    }
}
