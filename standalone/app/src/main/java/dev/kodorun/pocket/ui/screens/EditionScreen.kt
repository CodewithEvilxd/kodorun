package dev.kodorun.pocket.ui.screens

import dev.kodorun.pocket.ui.theme.screenBackdrop
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.ui.Nav
import dev.kodorun.pocket.ui.components.IconBtn
import dev.kodorun.pocket.ui.components.TopBar
import dev.kodorun.pocket.ui.components.Txt
import dev.kodorun.pocket.ui.theme.AppIcons
import dev.kodorun.pocket.ui.theme.Ic
import dev.kodorun.pocket.ui.theme.InterFamily
import dev.kodorun.pocket.ui.theme.JetBrainsMono
import dev.kodorun.pocket.ui.theme.Look
import dev.kodorun.pocket.ui.theme.Looks
import dev.kodorun.pocket.ui.theme.Oc
import dev.kodorun.pocket.ui.theme.OcColors

@Composable
fun EditionScreen(nav: Nav) {
    val c = Oc.c
    val activeLook = Looks.of(Graph.prefs.edition)
    Column(Modifier.fillMaxSize().screenBackdrop("EditionScreen1")) {
        TopBar("Interface", left = { IconBtn(Ic.Back, { nav.pop() }) })
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 12.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Looks.all.chunked(2).forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    row.forEach { l ->
                        val on = activeLook.id == l.id
                        Column(
                            Modifier.weight(1f).clip(Oc.round(20.dp)).background(c.surface)
                                .border(if (on) 2.dp else 1.dp, if (on) c.link else c.border, Oc.round(20.dp))
                                .clickable { Graph.prefs.edition = l.id }.padding(10.dp),
                        ) {
                            LookPreview(l)
                            Spacer(Modifier.height(10.dp))
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Txt(l.title, Modifier.weight(1f), size = 15.sp, weight = FontWeight.Medium, maxLines = 1)
                                Box(Modifier.size(18.dp).clip(CircleShape).border(2.dp, if (on) c.link else c.border, CircleShape).padding(4.dp).then(if (on) Modifier.background(c.link, CircleShape) else Modifier))
                            }
                            Txt(l.sub, Modifier.padding(top = 3.dp), size = 12.sp, color = c.textDim, lineHeight = 16.sp, maxLines = 3)
                        }
                    }
                    if (row.size == 1) Spacer(Modifier.weight(1f))
                }
            }
            Txt("Colors, fonts and geometry switch immediately. Light and dark mode adapt cleanly across every studio look.", Modifier.padding(horizontal = 6.dp, vertical = 6.dp), size = 13.sp, color = c.textDim, lineHeight = 19.sp)
            val ctx = androidx.compose.ui.platform.LocalContext.current
            var intro by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(Graph.prefs.introEnabled) }
            val match = when (activeLook.id) {
                "terminal" -> AppIcons.all.firstOrNull { it.id == "pocket_terminal" }
                "blueprint" -> AppIcons.all.firstOrNull { it.id == "pocket_cobalt" }
                else -> AppIcons.all.firstOrNull { it.id == "pocket_obsidian" }
            }
            dev.kodorun.pocket.ui.components.SettingsGroup(Modifier.padding(top = 4.dp)) {
                dev.kodorun.pocket.ui.components.SettingsRow("Launch animation", subtitle = "Plays when KodoPocket starts; tap to skip", icon = Ic.Play, trailing = {
                    dev.kodorun.pocket.ui.components.OcSwitch(intro) { intro = it; Graph.prefs.introEnabled = it }
                })
                dev.kodorun.pocket.ui.components.SettingsRow("Play it now", icon = Ic.Sparkle, onClick = { dev.kodorun.pocket.ui.components.Intro.replay.intValue++ })
                if (match != null) dev.kodorun.pocket.ui.components.SettingsRow(
                    if (Graph.prefs.appIcon == match.id) "Icon matches this interface" else "Use ${match.label} icon",
                    subtitle = "Any icon can still be picked in Settings → App icon", icon = Ic.Image,
                    onClick = { Graph.prefs.appIcon = match.id; AppIcons.apply(ctx, match.id) },
                )
            }
        }
    }
}

/** Mini studio preview in the theme's own palette, corners, and typography. */
@Composable
internal fun LookPreview(l: Look) {
    val p: OcColors = l.dark
    val font: FontFamily = when (l.id) { "terminal" -> JetBrainsMono; else -> InterFamily }
    val r: (Dp) -> Shape = { d ->
        when (l.id) {
            "terminal" -> RoundedCornerShape(0.dp)
            "desktop" -> RoundedCornerShape(6.dp)
            else -> RoundedCornerShape((d * l.radius).let { x -> l.radiusMax?.let { x.coerceAtMost(it.dp) } ?: x })
        }
    }
    val send = l.sendColor?.invoke(p) ?: p.accent
    Box(Modifier.fillMaxWidth().height(132.dp).clip(r(14.dp)).background(p.bg).border(1.dp, p.border, r(14.dp)).padding(9.dp)) {
        Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.SpaceBetween) {
            Column {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.size(6.dp).clip(CircleShape).background(p.ok))
                    Spacer(Modifier.width(5.dp))
                    Txt(if (l.id == "terminal") "kodopocket>" else "KodoPocket", size = 13.sp, color = p.text, family = font, weight = FontWeight.SemiBold)
                }
                Spacer(Modifier.height(6.dp))
                val msg = "add cobalt theme"
                when (l.user) {
                    "line" -> Box(Modifier.align(Alignment.End).border(1.dp, p.accent, r(10.dp)).padding(horizontal = 8.dp, vertical = 4.dp)) { Txt(msg, size = 10.sp, color = p.text, family = font) }
                    "card" -> Box(Modifier.align(Alignment.End).clip(r(10.dp)).background(p.userBubble).border(1.dp, p.border, r(10.dp)).padding(horizontal = 8.dp, vertical = 4.dp)) { Txt(msg, size = 10.sp, color = p.text, family = font) }
                    else -> if (l.id == "terminal") Row(Modifier.fillMaxWidth().height(22.dp).background(p.surface)) {
                        Box(Modifier.width(3.dp).fillMaxHeight().background(p.accent)); Txt(msg, Modifier.padding(start = 6.dp).align(Alignment.CenterVertically), size = 10.sp, color = p.text, family = font)
                    } else Box(Modifier.align(Alignment.End).clip(r(12.dp)).background(p.userBubble).padding(horizontal = 8.dp, vertical = 4.dp)) { Txt(msg, size = 10.sp, color = p.text, family = font) }
                }
                Spacer(Modifier.height(5.dp))
                val ans = "Updated palette & rebuilt APK."
                when (l.reply) {
                    "card" -> Box(Modifier.fillMaxWidth().clip(r(10.dp)).background(p.surface).border(1.dp, p.border, r(10.dp)).padding(horizontal = 8.dp, vertical = 4.dp)) { Txt(ans, size = 10.sp, color = p.text, family = font) }
                    else -> Txt(ans, size = 10.sp, color = p.text, family = font)
                }
            }
            Row(
                Modifier.fillMaxWidth().height(28.dp).clip(if (l.compact) RoundedCornerShape(50) else r(12.dp)).background(p.surface).border(1.dp, p.border, if (l.compact) RoundedCornerShape(50) else r(12.dp)).padding(horizontal = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Txt(if (l.id == "terminal") "Build · local" else "Ask Pocket Fox…", size = 10.sp, color = p.textDim, family = font, maxLines = 1)
                Spacer(Modifier.weight(1f))
                Box(Modifier.size(18.dp).clip(if (l.pill != null || l.id != "signature") r(5.dp) else CircleShape).background(send))
            }
        }
    }
}
