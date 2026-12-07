package dev.kodorun.pocket.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.R
import dev.kodorun.pocket.ui.theme.Oc

/**
 * Cold-start KodoPocket splash intro (plays once on startup while the Linux runtime warms up, tap to skip).
 */
object Intro {
    var played = false
    val replay = mutableIntStateOf(0)
}

private fun seg(t: Float, a: Float, b: Float): Float {
    val k = ((t - a) / (b - a)).coerceIn(0f, 1f)
    return k * k * (3 - 2 * k)
}

private fun pop(t: Float, a: Float, b: Float): Float {
    val k = ((t - a) / (b - a)).coerceIn(0f, 1f)
    if (k == 0f) return 0f
    val s = 1.70158f * 1.3f
    val x = k - 1
    return x * x * ((s + 1) * x + s) + 1
}

@Composable
fun IntroHost() {
    val replay by Intro.replay
    var show by remember { mutableStateOf(!Intro.played && Graph.prefs.introEnabled) }
    LaunchedEffect(replay) { if (replay > 0) show = true }
    if (!show) return
    val dur = if (Oc.terminal) 1600 else 1550
    val t = remember(replay) { Animatable(0f) }
    val fade = remember(replay) { Animatable(1f) }
    LaunchedEffect(replay) {
        Intro.played = true
        t.snapTo(0f); fade.snapTo(1f)
        t.animateTo(1f, tween(dur, easing = LinearEasing))
        fade.animateTo(0f, tween(280, easing = LinearEasing))
        show = false
    }
    Box(
        Modifier.fillMaxSize().graphicsLayer { alpha = fade.value }
            .clickable(remember { MutableInteractionSource() }, null) { Intro.played = true; show = false },
    ) {
        if (Oc.terminal) TerminalPocketIntro(t.value) else KodoPocketIntro(t.value, 1f - fade.value)
    }
}

@Composable
private fun KodoPocketIntro(t: Float, exit: Float) {
    val c = Oc.c
    val lift = exit * 8f
    val popScale = pop(t, 0f, 0.36f)
    val badgeAlpha = seg(t, 0f, 0.2f)
    val ringSweep = seg(t, 0.08f, 0.65f)
    val wordFade = seg(t, 0.24f, 0.56f)
    val subFade = seg(t, 0.48f, 0.78f)
    Box(Modifier.fillMaxSize().background(c.bg)) {
        // Subtle technical cobalt orbital ring + Pocket Fox emblem
        Column(
            Modifier.align(Alignment.Center).offset(y = (-26).dp).graphicsLayer { translationY = -lift.dp.toPx() },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Box(Modifier.size(144.dp), contentAlignment = Alignment.Center) {
                Canvas(Modifier.fillMaxSize()) {
                    val stroke = 2.dp.toPx()
                    drawCircle(c.border.copy(alpha = badgeAlpha * 0.45f), size.minDimension * 0.47f, style = Stroke(stroke))
                    drawArc(
                        c.accent.copy(alpha = badgeAlpha),
                        startAngle = -90f,
                        sweepAngle = 360f * ringSweep,
                        useCenter = false,
                        style = Stroke(stroke * 1.4f, cap = StrokeCap.Round),
                    )
                }
                Image(
                    painter = painterResource(R.drawable.pocket_fox_emblem),
                    contentDescription = "KodoPocket",
                    modifier = Modifier.size(106.dp).graphicsLayer {
                        alpha = badgeAlpha
                        val sc = 0.72f + 0.28f * popScale
                        scaleX = sc; scaleY = sc
                    },
                )
            }
            Spacer(Modifier.height(22.dp))
            Row(
                Modifier.graphicsLayer { alpha = wordFade; translationY = (1f - wordFade) * 10.dp.toPx() },
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Kodo", color = c.text, fontSize = 36.sp, fontFamily = dev.kodorun.pocket.ui.theme.MarkFamily, fontWeight = FontWeight.Bold, letterSpacing = (-0.03).em)
                Text("Pocket", color = c.accent, fontSize = 36.sp, fontFamily = dev.kodorun.pocket.ui.theme.MarkFamily, fontWeight = FontWeight.Bold, letterSpacing = (-0.03).em)
            }
            Spacer(Modifier.height(10.dp))
            Row(
                Modifier.graphicsLayer { alpha = subFade },
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Box(Modifier.size(7.dp).clip(CircleShape).background(c.ok))
                Text("LOCAL UBUNTU + OPENCODE", color = c.textDim, fontSize = 11.sp, fontFamily = Oc.mono, letterSpacing = 0.14.em)
            }
        }
        Text(
            "by KodoRun",
            color = c.textDim.copy(alpha = 0.72f),
            fontSize = 13.sp,
            fontFamily = Oc.mono,
            modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 48.dp).graphicsLayer { alpha = subFade },
        )
    }
}

@Composable
private fun TerminalPocketIntro(t: Float) {
    val c = Oc.c
    val cmd = ">_ kodopocket --boot"
    val n = (seg(t, 0.05f, 0.52f) * cmd.length).toInt()
    val statusFade = seg(t, 0.56f, 0.8f)
    Box(Modifier.fillMaxSize().background(c.bg).padding(32.dp), contentAlignment = Alignment.CenterStart) {
        Column {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(cmd.take(n), fontFamily = Oc.mono, fontSize = 20.sp, color = c.text)
                Spacer(Modifier.width(4.dp))
                Box(Modifier.size(width = 10.dp, height = 22.sp.value.dp).background(c.accent))
            }
            Spacer(Modifier.height(12.dp))
            Text(
                "Initializing pocket Linux sandbox & OpenCode daemon…",
                fontFamily = Oc.mono,
                fontSize = 13.sp,
                color = c.ok,
                modifier = Modifier.graphicsLayer { alpha = statusFade },
            )
            Spacer(Modifier.height(16.dp))
            Canvas(Modifier.width(160.dp).height(2.dp).graphicsLayer { alpha = statusFade }) {
                drawRect(c.border)
                drawRect(c.accent, Offset.Zero, Size(size.width * seg(t, 0.56f, 0.98f), size.height))
            }
        }
    }
}
