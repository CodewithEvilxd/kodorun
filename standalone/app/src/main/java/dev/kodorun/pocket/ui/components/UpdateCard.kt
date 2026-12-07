package dev.kodorun.pocket.ui.components

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.R
import dev.kodorun.pocket.ui.theme.MarkFamily
import dev.kodorun.pocket.ui.theme.Oc
import dev.kodorun.pocket.ui.theme.rememberMotionEnabled
import kotlinx.coroutines.launch

/**
 * Post-update release card styled in KodoPocket's obsidian + cobalt blueprint banner with Pocket Fox.
 */
@Composable
fun UpdateCard(version: String, lines: List<String>, offerDesign: Boolean, onDone: () -> Unit) {
    val c = Oc.c
    val scope = rememberCoroutineScope()
    var step by remember { mutableIntStateOf(0) }
    var cardShown by remember { mutableStateOf(true) }
    val reveal = remember { Animatable(0f) }
    val veil = remember { Animatable(0f) }
    var origin by remember { mutableStateOf(Offset.Zero) }
    val motion = rememberMotionEnabled()
    val enter = remember { Animatable(if (motion) 0f else 1f) }
    LaunchedEffect(Unit) { enter.animateTo(1f, tween(220, easing = FastOutSlowInEasing)) }

    fun applyStudioTheme() = scope.launch {
        cardShown = false
        if (motion) { veil.snapTo(1f); reveal.animateTo(1f, tween(420, easing = FastOutSlowInEasing)) }
        Graph.prefs.edition = "signature"
        step = 2
        if (motion) { kotlinx.coroutines.delay(90); cardShown = true; veil.animateTo(0f, tween(320)) } else cardShown = true
        reveal.snapTo(0f)
    }

    BoxWithConstraints(
        Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.55f * enter.value * (if (cardShown) 1f else 1f - veil.value)))
            .clickable(remember { MutableInteractionSource() }, null) {},
        contentAlignment = Alignment.Center,
    ) {
        val maxR = kotlin.math.hypot(constraints.maxWidth.toFloat(), constraints.maxHeight.toFloat())
        if (cardShown) Column(
            Modifier.padding(horizontal = 24.dp).widthIn(max = 348.dp).fillMaxWidth()
                .graphicsLayer { alpha = enter.value; translationY = (1f - enter.value) * 18.dp.toPx(); scaleX = 0.96f + 0.04f * enter.value; scaleY = scaleX }
                .clip(RoundedCornerShape(24.dp)).background(c.surface).border(1.dp, c.accent.copy(alpha = 0.35f), RoundedCornerShape(24.dp)),
        ) {
            PocketBanner(version, Modifier.padding(10.dp).onGloballyPositioned { origin = it.boundsInRoot().center })
            AnimatedContent(step, label = "updateStep", transitionSpec = {
                (fadeIn(tween(160)) + slideInVertically(tween(160)) { it / 8 }) togetherWith fadeOut(tween(90))
            }) { s ->
                Column(Modifier.fillMaxWidth().padding(start = 22.dp, end = 22.dp, top = 8.dp, bottom = 20.dp)) {
                    when (s) {
                        0 -> {
                            Txt("KodoPocket v$version is ready", size = 21.sp, weight = FontWeight.SemiBold, lineHeight = 27.sp)
                            Spacer(Modifier.height(6.dp))
                            Txt("Pocket Fox studio theme, custom cobalt runtime tools, and faster workspace navigation.", size = 15.sp, color = c.textDim, lineHeight = 21.sp)
                            Spacer(Modifier.height(18.dp))
                            Pill("Continue", { step = if (offerDesign) 1 else 2 }, Modifier.fillMaxWidth())
                        }
                        1 -> {
                            Txt("Switch to KodoPocket Studio theme?", size = 20.sp, weight = FontWeight.SemiBold, lineHeight = 26.sp)
                            Spacer(Modifier.height(6.dp))
                            Txt("You can switch studio looks anytime in Settings → Interface.", size = 15.sp, color = c.textDim, lineHeight = 21.sp)
                            Spacer(Modifier.height(18.dp))
                            Pill("Use Studio theme", { applyStudioTheme() }, Modifier.fillMaxWidth())
                            Spacer(Modifier.height(8.dp))
                            Pill("Keep current theme", { step = 2 }, Modifier.fillMaxWidth(), filled = false)
                        }
                        else -> {
                            Txt("What's new", size = 21.sp, weight = FontWeight.SemiBold)
                            Spacer(Modifier.height(10.dp))
                            Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
                                lines.forEach { l ->
                                    Row {
                                        Box(Modifier.padding(top = 8.dp).size(5.dp).clip(CircleShape).background(c.accent))
                                        Spacer(Modifier.width(12.dp))
                                        Txt(l, size = 15.sp, lineHeight = 21.sp)
                                    }
                                }
                            }
                            Spacer(Modifier.height(18.dp))
                            Pill("Done", onDone, Modifier.fillMaxWidth())
                        }
                    }
                }
            }
        }
        if (veil.value > 0f) Image(
            painterResource(R.drawable.update_banner), null, contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize().graphicsLayer { alpha = veil.value }.clip(CircleReveal(origin, reveal.value * maxR + 1f)),
        )
    }
}

private class CircleReveal(val center: Offset, val r: Float) : Shape {
    override fun createOutline(size: androidx.compose.ui.geometry.Size, layoutDirection: androidx.compose.ui.unit.LayoutDirection, density: androidx.compose.ui.unit.Density) =
        androidx.compose.ui.graphics.Outline.Generic(Path().apply { addOval(androidx.compose.ui.geometry.Rect(center, r)) })
}

@Composable
private fun PocketBanner(version: String, modifier: Modifier = Modifier) {
    val motion = rememberMotionEnabled()
    val t = rememberInfiniteTransition(label = "pocket_banner")
    val hover by if (motion) t.animateFloat(-4f, 4f, infiniteRepeatable(tween(2200, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "hover") else remember { mutableStateOf(0f) }
    Box(modifier.fillMaxWidth().aspectRatio(1.45f).clip(RoundedCornerShape(18.dp))) {
        Image(painterResource(R.drawable.update_banner), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        Image(
            painterResource(R.drawable.pocket_fox_emblem),
            contentDescription = "Pocket Fox",
            modifier = Modifier.size(116.dp).align(Alignment.CenterEnd).padding(end = 18.dp).graphicsLayer { translationY = hover },
        )
        Column(Modifier.align(Alignment.BottomStart).padding(start = 18.dp, bottom = 16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Txt("KodoPocket", size = 28.sp, color = Color.White, family = MarkFamily, weight = FontWeight.Bold, raw = true)
            }
            Spacer(Modifier.height(4.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Box(Modifier.size(7.dp).clip(CircleShape).background(Color(0xFF10B981)))
                Txt("v$version · by KodoRun", size = 12.sp, color = Color.White.copy(alpha = 0.85f), family = Oc.mono, raw = true)
            }
        }
    }
}
