package dev.kodorun.pocket.ui.components

import android.graphics.Bitmap
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.statusBars
import androidx.compose.ui.unit.sp
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.foundation.border
import androidx.compose.foundation.background
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.ui.theme.Oc
import dev.kodorun.pocket.ui.theme.glisseGlass
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin

/*
 * Pocket Fox mascot & KodoPocket studio backdrop. Draws our geometric snow-white & cobalt coding fox
 * inside its stitched dark-obsidian terminal pocket sleeve, plus crisp blueprint coordinate grids.
 */

// ---------- mascot ----------

internal const val CW = 748f
internal const val CH = 520f
private val WHITE = Color(0xFFF8FAFC)
private val GREY = Color(0xFFCBD5E1)
private val COBALT = Color(0xFF0055FF)
private val COBALT_BRIGHT = Color(0xFF1E7BFF)
private val POCKET_DARK = Color(0xFF0B1120)
private val EMERALD = Color(0xFF10B981)
internal val INK = Color(0xFF0F172A)

enum class CloudMood { Idle, Happy, Angry, Sleep, Love, Wink, Surprised, Dizzy, Drowsy }

/**
 * Interactive vector Pocket Fox inside box [w] wide (height = w * CH / CW), top left at [x], [y].
 */
internal fun DrawScope.drawIconCloud(
    x: Float, y: Float, w: Float, mood: CloudMood, eyeDx: Float, blink: Float, eye: Color,
    eyeDy: Float = 0f, outline: Color? = null, body: Color = WHITE, shade: Color = COBALT,
) {
    val k = w / CW
    fun px(v: Float) = x + v * k
    fun py(v: Float) = y + v * k
    val strokeW = (14f * k).coerceAtLeast(1.5f)
    val keyline = outline ?: INK
    // Use standard white fur unless HelperGlyph requests a pastel tint; use passed color as pocket trim accent
    val isHelperTinted = body != WHITE
    val furColor = WHITE
    val accentBlue = if (isHelperTinted) body else shade
    val pocketInside = POCKET_DARK

    // 1. Fox head & pointed ears silhouette
    val headPath = Path().apply {
        moveTo(px(195f), py(270f))
        lineTo(px(118f), py(240f))
        lineTo(px(150f), py(212f))
        lineTo(px(108f), py(190f))
        cubicTo(px(138f), py(130f), px(152f), py(42f), px(198f), py(12f))
        cubicTo(px(248f), py(28f), px(285f), py(66f), px(312f), py(94f))
        lineTo(px(336f), py(76f))
        lineTo(px(370f), py(42f))
        lineTo(px(390f), py(86f))
        lineTo(px(436f), py(94f))
        cubicTo(px(463f), py(66f), px(500f), py(28f), px(550f), py(12f))
        cubicTo(px(596f), py(42f), px(610f), py(130f), px(640f), py(190f))
        lineTo(px(598f), py(212f))
        lineTo(px(630f), py(240f))
        lineTo(px(553f), py(270f))
        close()
    }
    drawPath(headPath, furColor)
    drawPath(headPath, keyline, style = Stroke(strokeW, join = StrokeJoin.Round, cap = StrokeCap.Round))

    // 2. Inner cobalt ears
    val earL = Path().apply {
        moveTo(px(212f), py(52f))
        cubicTo(px(184f), py(95f), px(182f), py(152f), px(208f), py(184f))
        cubicTo(px(246f), py(162f), px(274f), py(132f), px(290f), py(108f))
        close()
    }
    val earR = Path().apply {
        moveTo(px(536f), py(52f))
        cubicTo(px(564f), py(95f), px(566f), py(152f), px(540f), py(184f))
        cubicTo(px(502f), py(162f), px(474f), py(132f), px(458f), py(108f))
        close()
    }
    drawPath(earL, accentBlue)
    drawPath(earR, accentBlue)

    // 3. Stitched terminal pocket sleeve
    val pocketOuter = Path().apply {
        moveTo(px(164f), py(254f))
        lineTo(px(584f), py(254f))
        lineTo(px(584f), py(396f))
        cubicTo(px(584f), py(432f), px(424f), py(498f), px(374f), py(506f))
        cubicTo(px(324f), py(498f), px(164f), py(432f), px(164f), py(396f))
        close()
    }
    drawPath(pocketOuter, accentBlue)
    drawPath(pocketOuter, keyline, style = Stroke(strokeW, join = StrokeJoin.Round))

    val pocketBody = Path().apply {
        moveTo(px(192f), py(290f))
        lineTo(px(556f), py(290f))
        lineTo(px(556f), py(390f))
        cubicTo(px(556f), py(416f), px(416f), py(470f), px(374f), py(478f))
        cubicTo(px(332f), py(470f), px(192f), py(416f), px(192f), py(390f))
        close()
    }
    drawPath(pocketBody, pocketInside)

    // Diagonal top cuff flap & live emerald dot
    val cuff = Path().apply {
        moveTo(px(164f), py(254f))
        lineTo(px(584f), py(254f))
        lineTo(px(584f), py(288f))
        lineTo(px(268f), py(334f))
        lineTo(px(164f), py(294f))
        close()
    }
    drawPath(cuff, COBALT_BRIGHT.takeUnless { isHelperTinted } ?: shade)
    drawPath(cuff, keyline, style = Stroke(strokeW * 0.7f, join = StrokeJoin.Round))

    // Stitched dashed cobalt trim
    val stitch = Path().apply {
        moveTo(px(180f), py(318f))
        lineTo(px(180f), py(394f))
        lineTo(px(374f), py(492f))
        lineTo(px(568f), py(394f))
        lineTo(px(568f), py(304f))
    }
    drawPath(
        stitch,
        accentBlue.copy(alpha = 0.85f),
        style = Stroke(
            width = (6f * k).coerceAtLeast(1f),
            cap = StrokeCap.Round,
            pathEffect = PathEffect.dashPathEffect(floatArrayOf(14f * k, 12f * k)),
        ),
    )

    // Crisp white >_ terminal glyph on pocket center & emerald live indicator
    val cmdStroke = (18f * k).coerceAtLeast(1.8f)
    val cmd = Path().apply {
        moveTo(px(306f), py(356f))
        lineTo(px(358f), py(386f))
        lineTo(px(306f), py(416f))
        moveTo(px(376f), py(424f))
        lineTo(px(436f), py(424f))
    }
    drawPath(cmd, Color.White, style = Stroke(cmdStroke, cap = StrokeCap.Round, join = StrokeJoin.Round))
    drawCircle(EMERALD, radius = (18f * k).coerceAtLeast(2f), center = Offset(px(520f), py(330f)))

    // 4. Folded fox paws gripping the pocket edge
    listOf(272f, 476f).forEach { pawX ->
        val pw = 104f * k; val ph = 62f * k
        drawOval(furColor, Offset(px(pawX) - pw / 2f, py(226f)), Size(pw, ph))
        drawOval(keyline, Offset(px(pawX) - pw / 2f, py(226f)), Size(pw, ph), style = Stroke(strokeW * 0.85f))
        drawLine(keyline, Offset(px(pawX - 16f), py(268f)), Offset(px(pawX - 16f), py(282f)), strokeWidth = strokeW * 0.55f, cap = StrokeCap.Round)
        drawLine(keyline, Offset(px(pawX + 16f), py(268f)), Offset(px(pawX + 16f), py(282f)), strokeWidth = strokeW * 0.55f, cap = StrokeCap.Round)
    }

    // 5. Nose & Expressive Mood Eyes
    val nose = Path().apply {
        moveTo(px(346f), py(206f))
        lineTo(px(402f), py(206f))
        cubicTo(px(402f), py(232f), px(384f), py(244f), px(374f), py(244f))
        cubicTo(px(364f), py(244f), px(346f), py(232f), px(346f), py(206f))
        close()
    }
    drawPath(nose, keyline)

    val eyeShiftX = if (mood == CloudMood.Idle || mood == CloudMood.Wink || mood == CloudMood.Surprised) eyeDx * CW else 0f
    val eyeY = 178f + eyeDy * CW
    val eyeColor = if (mood == CloudMood.Angry) Color(0xFFEF4444) else if (eye == WHITE || eye == Color.White) COBALT else accentBlue
    val eyeStroke = (22f * k).coerceAtLeast(2f)

    listOf(278f, 470f).forEachIndexed { i, baseCx ->
        val cx = baseCx + eyeShiftX
        when {
            mood == CloudMood.Sleep || (mood == CloudMood.Idle && blink > 0.5f) -> {
                val arch = Path().apply {
                    moveTo(px(cx - 38f), py(eyeY + 6f))
                    quadraticTo(px(cx), py(eyeY + 18f), px(cx + 38f), py(eyeY + 6f))
                }
                drawPath(arch, eyeColor, style = Stroke(eyeStroke * 0.72f, cap = StrokeCap.Round))
            }
            mood == CloudMood.Idle || mood == CloudMood.Happy || mood == CloudMood.Love -> {
                val liftH = if (mood == CloudMood.Happy || mood == CloudMood.Love) 38f else 28f
                val arch = Path().apply {
                    moveTo(px(cx - 42f), py(eyeY + 12f))
                    quadraticTo(px(cx), py(eyeY - liftH), px(cx + 42f), py(eyeY + 12f))
                }
                drawPath(arch, eyeColor, style = Stroke(eyeStroke, cap = StrokeCap.Round))
                if (mood == CloudMood.Love) {
                    val bx = if (i == 0) cx - 44f else cx + 18f
                    drawOval(Color(0xFFF472B6).copy(alpha = 0.65f), Offset(px(bx), py(eyeY + 20f)), Size(42f * k, 20f * k))
                }
            }
            mood == CloudMood.Wink -> if (i == 0) {
                val arch = Path().apply {
                    moveTo(px(cx - 40f), py(eyeY + 10f))
                    quadraticTo(px(cx), py(eyeY - 30f), px(cx + 40f), py(eyeY + 10f))
                }
                drawPath(arch, eyeColor, style = Stroke(eyeStroke, cap = StrokeCap.Round))
            } else {
                drawCircle(eyeColor, radius = 26f * k, center = Offset(px(cx), py(eyeY)))
                drawCircle(Color.White, radius = 9f * k, center = Offset(px(cx - 8f), py(eyeY - 8f)))
            }
            mood == CloudMood.Surprised -> {
                drawCircle(eyeColor, radius = 32f * k, center = Offset(px(cx), py(eyeY)))
                drawCircle(Color.White, radius = 11f * k, center = Offset(px(cx - 9f), py(eyeY - 9f)))
            }
            mood == CloudMood.Angry -> {
                drawCircle(eyeColor, radius = 22f * k, center = Offset(px(cx), py(eyeY + 6f)))
                val sY = if (i == 0) eyeY - 24f else eyeY - 6f
                val eY = if (i == 0) eyeY - 6f else eyeY - 24f
                drawLine(keyline, Offset(px(cx - 42f), py(sY)), Offset(px(cx + 42f), py(eY)), strokeWidth = eyeStroke * 0.78f, cap = StrokeCap.Round)
            }
            mood == CloudMood.Dizzy -> {
                val r = 24f * k
                drawLine(eyeColor, Offset(px(cx) - r, py(eyeY) - r), Offset(px(cx) + r, py(eyeY) + r), strokeWidth = eyeStroke * 0.75f, cap = StrokeCap.Round)
                drawLine(eyeColor, Offset(px(cx) + r, py(eyeY) - r), Offset(px(cx) - r, py(eyeY) + r), strokeWidth = eyeStroke * 0.75f, cap = StrokeCap.Round)
            }
            mood == CloudMood.Drowsy -> {
                val arch = Path().apply {
                    moveTo(px(cx - 38f), py(eyeY))
                    quadraticTo(px(cx), py(eyeY + 12f), px(cx + 38f), py(eyeY))
                }
                drawPath(arch, eyeColor, style = Stroke(eyeStroke * 0.8f, cap = StrokeCap.Round))
            }
        }
    }
}

/**
 * Step counter: jerky motion, redrawn only a few times a second. Read it while drawing (not in composition),
 * so a tick redraws the canvas and recomposes nothing. Stands still with motion off or the app in the background.
 */
@Composable
private fun rememberSteps(periodMs: Long): androidx.compose.runtime.State<Int> {
    val n = remember { mutableIntStateOf(0) }
    if (dev.kodorun.pocket.ui.theme.rememberMotionEnabled()) dev.kodorun.pocket.ui.theme.WhileStarted(periodMs) { while (true) { delay(periodMs); n.intValue++ } }
    return n
}

/** The mascot's endless idle motion: blinking, looking around, floating. Null with motion off: a still frame. */
private class IdleMotion(val blink: androidx.compose.runtime.State<Float>, val look: androidx.compose.runtime.State<Float>, val bob: androidx.compose.runtime.State<Float>)

@Composable
private fun rememberIdleMotion(): IdleMotion {
    val t = rememberInfiniteTransition(label = "cloud")
    val blinkT = t.animateFloat(0f, 1f, infiniteRepeatable(keyframes { durationMillis = 4400; 0f at 0; 0f at 4100; 1f at 4180; 1f at 4260; 0f at 4340 }), label = "blink")
    // looks around rarely and calmly: every 12 seconds to the left, then right, and back
    val lookT = t.animateFloat(0f, 0f, infiniteRepeatable(keyframes {
        durationMillis = 12000
        0f at 0; 0f at 6000; -1f at 6400 using androidx.compose.animation.core.FastOutSlowInEasing; -1f at 7600
        1f at 8200 using androidx.compose.animation.core.FastOutSlowInEasing; 1f at 9400; 0f at 9800 using androidx.compose.animation.core.FastOutSlowInEasing
    }), label = "look")
    val bob = t.animateFloat(0f, 1f, infiniteRepeatable(tween(2600, easing = androidx.compose.animation.core.FastOutSlowInEasing), RepeatMode.Reverse), label = "bob")
    return remember { IdleMotion(blinkT, lookT, bob) }
}

/**
 * The KodoPocket cloud mascot. Floats, blinks, now and then looks around; [watching] means it looks down
 * at the input while someone types. While thinking, pixel rain falls under it.
 *
 * You can play with it:
 * - tap: it cheers and bounces; two in a row: it winks; five: it gets angry and shakes;
 * - hold: it falls asleep ("z" float up); tap a sleeping one: it wakes with wide eyes;
 * - pet it (move a finger back and forth): it squints, blushes, hearts float up;
 * - pull and release: it stretches after the finger and springs back, its eyes follow the finger;
 * - flick up: it jumps;
 * - shake the phone: it gets dizzy ("x" eyes); tilt it: it looks toward the tilt;
 * - leave it alone for long: first it nods off, then falls asleep by itself; at night it's drowsy.
 */
@Composable
fun PixelCloud(modifier: Modifier, thinking: Boolean = false, interactive: Boolean = true, watching: Boolean = false, onReact: ((String) -> Unit)? = null, cue: Any? = null) {
    val c = Oc.c
    val vibrate = rememberHaptic()
    // it never buzzes from the background (a plug-in, a pocket): only while the app is in front
    val life = androidx.lifecycle.compose.LocalLifecycleOwner.current.lifecycle
    val haptic = { if (Graph.prefs.mascotHaptics && life.currentState.isAtLeast(androidx.lifecycle.Lifecycle.State.RESUMED)) vibrate() }
    val scope = rememberCoroutineScope()
    var mood by remember { mutableStateOf(CloudMood.Idle) }
    val taps = remember { ArrayDeque<Long>() }
    var calmJob by remember { mutableStateOf<kotlinx.coroutines.Job?>(null) }
    val squash = remember { Animatable(1f) }
    val shake = remember { Animatable(0f) }
    val pullX = remember { Animatable(0f) }
    val pullY = remember { Animatable(0f) }
    val jump = remember { Animatable(0f) }
    var touchLook by remember { mutableStateOf<Offset?>(null) }   // where to look while a finger is on the cloud (-1..1)
    var tilt by remember { mutableStateOf(0f) }
    var lastTouch by remember { mutableStateOf(System.currentTimeMillis()) }
    val hearts = remember { androidx.compose.runtime.mutableStateListOf<Bit>() }   // hearts, notes, stars, drops, "?"
    val flip = remember { Animatable(1f) }       // spinning around
    val dartX = remember { Animatable(0f) }      // eyes darting / looking up
    val dartY = remember { Animatable(0f) }
    var lastTapKind by remember { mutableIntStateOf(-1) }
    var upside by remember { mutableStateOf(false) }
    var lowBattery by remember { mutableStateOf(false) }
    val holiday = Holiday.chosen()
    val prefs = Graph.prefs
    val ctx = androidx.compose.ui.platform.LocalContext.current
    var clock by remember { mutableStateOf(0L) }
    fun calm(ms: Long) {
        // an interrupted reaction must not leave the eyes off to the side or the cloud turned around
        if (calmJob?.isActive == true) scope.launch { dartX.snapTo(0f); dartY.snapTo(0f); flip.snapTo(1f) }
        calmJob?.cancel(); calmJob = scope.launch { delay(ms); mood = CloudMood.Idle }
    }
    fun set(m: CloudMood, ms: Long) { mood = m; calm(ms) }
    fun boing(depth: Float = 0.84f) = scope.launch { squash.snapTo(depth); squash.animateTo(1f, spring(0.4f, 600f)) }
    fun wobble(amp: Float) = scope.launch {
        shake.snapTo(0f)
        listOf(amp, -amp, amp * 0.7f, -amp * 0.7f, amp * 0.3f, 0f).forEach { shake.animateTo(it, tween(45)) }
    }
    fun heart(x: Float = 0.2f + Math.random().toFloat() * 0.6f) { hearts.add(Bit('h', x, System.currentTimeMillis())) }
    fun bit(kind: Char, x: Float, delayMs: Long = 0) { hearts.add(Bit(kind, x, System.currentTimeMillis() + delayMs)) }
    // one tap: a different reaction each time, never the same one twice in a row
    fun tapReaction() {
        onReact?.invoke("tap")
        var kind: Int
        do kind = (0..9).random() while (kind == lastTapKind)
        lastTapKind = kind
        calmJob?.cancel()
        calmJob = scope.launch {
            when (kind) {
                // cheers and bounces
                0 -> { mood = CloudMood.Happy; boing(); delay(1000) }
                // hops
                1 -> { mood = CloudMood.Happy; jump.animateTo(-0.28f, tween(110)); jump.animateTo(0f, tween(110)); boing(0.82f); delay(700) }
                // spins around
                2 -> { mood = CloudMood.Surprised; flip.animateTo(-1f, tween(140)); flip.animateTo(1f, tween(140)); boing(0.9f); mood = CloudMood.Happy; delay(600) }
                // dances to notes
                3 -> { mood = CloudMood.Happy; bit('n', 0.75f); bit('n', 0.25f, 260)
                    repeat(2) { shake.animateTo(0.035f, tween(90)); shake.animateTo(-0.035f, tween(90)) }; shake.animateTo(0f, tween(60)); delay(500) }
                // hums
                4 -> { mood = CloudMood.Happy; bit('n', 0.7f); bit('n', 0.45f, 220); bit('n', 0.8f, 440); delay(1200) }
                // sparkles around, eyes wider
                5 -> { mood = CloudMood.Surprised; listOf(0.05f, 0.95f, 0.5f, 0.2f, 0.8f).forEachIndexed { i, x -> bit('s', x, i * 70L) }; boing(0.9f); delay(800) }
                // eyes dart back and forth
                6 -> { mood = CloudMood.Idle; listOf(-1f, 1f, -1f, 0f).forEach { dartX.animateTo(it, tween(90)); delay(60) } }
                // peekaboo: closes and pops open its eyes
                7 -> { mood = CloudMood.Sleep; delay(320); mood = CloudMood.Surprised; boing(0.8f); delay(600) }
                // sneezes a little rain
                8 -> { mood = CloudMood.Sleep; delay(180); mood = CloudMood.Angry; boing(0.75f)
                    shake.animateTo(0.04f, tween(50)); shake.animateTo(0f, tween(80))
                    listOf(0.25f, 0.45f, 0.65f, 0.35f, 0.55f).forEachIndexed { i, x -> bit('d', x, i * 40L) }; delay(500) }
                // wonders: "?" and a look up
                else -> { mood = CloudMood.Idle; bit('q', 0.82f); dartY.animateTo(-1f, tween(120)); dartX.animateTo(0.6f, tween(120)); delay(900); dartX.animateTo(0f, tween(120)); dartY.animateTo(0f, tween(120)) }
            }
            mood = CloudMood.Idle
        }
    }

    // a cue from outside (a new tour page): answers with a random reaction, like a tap
    LaunchedEffect(cue) { if (cue != null) { delay(250); tapReaction() } }
    // the agent finished: a happy hop; an error: eyes down and a small settle
    val outcome = MascotSignals.outcome
    val hop = dev.kodorun.pocket.ui.theme.rememberMotionEnabled()
    LaunchedEffect(outcome) {
        if (outcome == null || !interactive || System.currentTimeMillis() - outcome.at > 3000) return@LaunchedEffect
        calmJob?.cancel()
        if (outcome.ok) {
            mood = CloudMood.Happy
            if (hop) { jump.animateTo(-0.22f, tween(110)); jump.animateTo(0f, tween(110)); boing(0.85f) }
            delay(900)
        } else {
            mood = CloudMood.Drowsy
            if (hop) boing(0.93f)
            delay(1200)
        }
        mood = CloudMood.Idle
    }
    // hearts float up for ~0.9 s; the clock ticks only while they exist
    LaunchedEffect(hearts.isNotEmpty()) {
        while (hearts.isNotEmpty()) {
            androidx.compose.runtime.withFrameMillis { }
            clock = System.currentTimeMillis()
            hearts.removeAll { clock - it.born > it.life }
        }
    }
    // someone started typing: it wakes up (if it dozed off) and looks down at the input
    val typing by androidx.compose.runtime.rememberUpdatedState(watching)
    LaunchedEffect(watching) {
        if (!watching) return@LaunchedEffect
        lastTouch = System.currentTimeMillis()
        if (mood == CloudMood.Sleep || mood == CloudMood.Drowsy) { onReact?.invoke("wake"); set(CloudMood.Surprised, 600) }
    }
    // bored: after 40 s without touches it nods off, after 80 s it falls asleep by itself (never while you type)
    dev.kodorun.pocket.ui.theme.WhileStarted(interactive) {
        if (!interactive) return@WhileStarted
        while (true) {
            delay(2000)
            if (typing) { lastTouch = System.currentTimeMillis(); continue }
            val idle = System.currentTimeMillis() - lastTouch
            if (!prefs.mascotSleepy) continue
            if (mood == CloudMood.Idle && idle > 40_000) mood = CloudMood.Drowsy
            if (mood == CloudMood.Drowsy && idle > 80_000) { calmJob?.cancel(); mood = CloudMood.Sleep }
        }
    }
    // phone turned over: it stares and shakes until turned back
    LaunchedEffect(upside) {
        if (!upside) { if (mood == CloudMood.Surprised) mood = CloudMood.Idle; return@LaunchedEffect }
        calmJob?.cancel(); mood = CloudMood.Surprised; haptic()
        while (true) { shake.animateTo(0.02f, tween(40)); shake.animateTo(-0.02f, tween(40)) }
    }
    // charging: plugged in, it cheers with lightning overhead; battery under 15 %, it's drowsy
    androidx.compose.runtime.DisposableEffect(interactive) {
        if (!interactive || !prefs.mascotBattery) return@DisposableEffect onDispose { }
        var plugged: Boolean? = null
        val r = object : android.content.BroadcastReceiver() {
            override fun onReceive(cx: android.content.Context, i: android.content.Intent) {
                val now = i.getIntExtra(android.os.BatteryManager.EXTRA_PLUGGED, 0) != 0
                val lvl = i.getIntExtra(android.os.BatteryManager.EXTRA_LEVEL, -1)
                val scale = i.getIntExtra(android.os.BatteryManager.EXTRA_SCALE, 100).coerceAtLeast(1)
                lowBattery = !now && lvl in 0 until scale * 15 / 100
                if (plugged == false && now) {
                    lastTouch = System.currentTimeMillis(); haptic(); dev.kodorun.pocket.data.Sounds.play(dev.kodorun.pocket.data.Sounds.S.Tap); set(CloudMood.Happy, 1500); boing(0.8f)
                    bit('z', 0.78f); bit('z', 0.78f, 450); bit('z', 0.78f, 900)
                }
                plugged = now
            }
        }
        ctx.registerReceiver(r, android.content.IntentFilter(android.content.Intent.ACTION_BATTERY_CHANGED))
        onDispose { runCatching { ctx.unregisterReceiver(r) } }
    }
    // morning: the first launch of the day after 6 am, it stretches and hops
    LaunchedEffect(interactive) {
        if (!interactive) return@LaunchedEffect
        val day = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date())
        if (!prefs.mascotMorning || CloudTalk.currentHour() < 6 || Graph.prefs.lastMorning == day) return@LaunchedEffect
        Graph.prefs.lastMorning = day
        delay(500)
        calmJob?.cancel(); mood = CloudMood.Drowsy
        squash.animateTo(1.22f, tween(260)); delay(350)
        mood = CloudMood.Happy
        squash.animateTo(1f, tween(90))
        jump.animateTo(-0.35f, tween(130)); jump.animateTo(0f, tween(130)); boing(0.8f)
        delay(700); mood = CloudMood.Idle
    }
    // holiday: its own things fly around (snow, confetti, leaves, bats); in autumn it "sneezes" by itself; on April 1 it suddenly turns around
    dev.kodorun.pocket.ui.theme.WhileStarted(holiday, interactive) {
        if (!interactive || holiday == null || !prefs.mascotSeasonal) return@WhileStarted
        var tick = 0
        while (true) {
            delay(if (holiday.ambient != null) holiday.every else 4000)
            tick++
            holiday.ambient?.let { a -> bit(a, -0.3f + Math.random().toFloat() * 1.6f) }
            if (mood != CloudMood.Idle) continue
            if (holiday.sneezes && tick % 23 == 0) {
                mood = CloudMood.Sleep; delay(160); mood = CloudMood.Angry; boing(0.78f)
                listOf(0.3f, 0.5f, 0.7f).forEachIndexed { i, x -> bit('d', x, i * 40L) }
                delay(400); mood = CloudMood.Idle
            }
            if (holiday == Holiday.AprilFools && tick % 5 == 0) { flip.animateTo(-1f, tween(140)); delay(1200); flip.animateTo(1f, tween(140)) }
        }
    }
    // dictation: while you speak, volume bars hop above its head
    val listening = MascotSignals.listening && interactive
    // phone shake and tilt (not with motion off: battery saver or animations turned off)
    val motion = dev.kodorun.pocket.ui.theme.rememberMotionEnabled()
    // the side menu: eyes follow it out; fully open, a short wide-eyed look; closed again, back to normal
    val drawerOut = MascotSignals.drawer
    val drawerOpen = interactive && drawerOut > 0.9f
    LaunchedEffect(drawerOpen) { if (drawerOpen && mood == CloudMood.Idle) set(CloudMood.Surprised, 500) }
    // only while the app is in front: in the background a shaken pocket made it react and vibrate
    val resumed = dev.kodorun.pocket.ui.theme.rememberResumed()
    androidx.compose.runtime.DisposableEffect(interactive, motion, resumed) {
        val sm = ctx.getSystemService(android.content.Context.SENSOR_SERVICE) as? android.hardware.SensorManager
        val acc = sm?.getDefaultSensor(android.hardware.Sensor.TYPE_ACCELEROMETER)
        if (!interactive || !motion || !resumed || !prefs.mascotSensors || sm == null || acc == null) return@DisposableEffect onDispose { }
        var lastShake = 0L; var jolts = 0; var gx = 0f
        val l = object : android.hardware.SensorEventListener {
            override fun onSensorChanged(e: android.hardware.SensorEvent) {
                val (ax, ay, az) = e.values
                gx = gx * 0.85f + ax * 0.15f
                val nt = (-gx / 6f).coerceIn(-1f, 1f)
                if (kotlin.math.abs(nt - tilt) > 0.08f) tilt = nt
                // upside down: gravity pulls toward the top of the screen
                val up = if (upside) ay < -4f else ay < -7f
                if (up != upside) upside = up
                val g = kotlin.math.sqrt(ax * ax + ay * ay + az * az)
                if (g > 19f) {
                    val now = System.currentTimeMillis()
                    jolts = if (now - lastShake < 450) jolts + 1 else 1
                    lastShake = now
                    if (jolts >= 3 && mood != CloudMood.Dizzy && !upside) { lastTouch = now; onReact?.invoke("dizzy"); set(CloudMood.Dizzy, 2200); wobble(0.06f); haptic() }
                }
            }
            override fun onAccuracyChanged(s: android.hardware.Sensor?, a: Int) {}
        }
        sm.registerListener(l, acc, android.hardware.SensorManager.SENSOR_DELAY_UI)
        onDispose { sm.unregisterListener(l) }
    }

    val frameS = rememberSteps(if (thinking) 130 else 240)
    val idleMotion = if (motion) rememberIdleMotion() else null
    val down by androidx.compose.animation.core.animateFloatAsState(if (watching) 1f else 0f, tween(200), label = "down")
    val tiltA by androidx.compose.animation.core.animateFloatAsState(tilt, tween(150), label = "tilt")
    val night = remember { java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY) in 0..4 }

    Canvas(
        modifier
            .graphicsLayer {
                scaleX = (2f - squash.value) * flip.value; scaleY = squash.value
                translationX = shake.value * size.width + pullX.value * size.width
                translationY = pullY.value * size.height + jump.value * size.height
                transformOrigin = TransformOrigin(0.5f, 0.75f)
            }
            .then(if (!interactive) Modifier else Modifier.pointerInput(Unit) {
                awaitEachGesture {
                    val first = awaitFirstDown()
                    MascotGrab.held = true
                    try {
                    val wasAsleep = mood == CloudMood.Sleep || mood == CloudMood.Drowsy
                    lastTouch = System.currentTimeMillis()
                    fun look(p: Offset) = Offset((p.x / size.width * 2 - 1).coerceIn(-1f, 1f), (p.y / size.height * 2 - 1).coerceIn(-1f, 1f))
                    if (!wasAsleep) touchLook = look(first.position)
                    val slop = viewConfiguration.touchSlop
                    var moved = false
                    var lastX = first.position.x; var dir = 0; var run = 0f; var turns = 0; var travel = 0f
                    val vt = androidx.compose.ui.input.pointer.util.VelocityTracker()
                    vt.addPosition(first.uptimeMillis, first.position)
                    var up: androidx.compose.ui.input.pointer.PointerInputChange? = null
                    // wait: released (tap), moved (gesture) or held (sleep)
                    val decided = withTimeoutOrNull(viewConfiguration.longPressTimeoutMillis) {
                        while (true) {
                            val ev = awaitPointerEvent()
                            val ch = ev.changes.firstOrNull() ?: continue
                            if (!ch.pressed) { up = ch; return@withTimeoutOrNull true }
                            if ((ch.position - first.position).getDistance() > slop) { moved = true; ch.consume(); return@withTimeoutOrNull true }
                            ch.consume()
                        }
                        @Suppress("UNREACHABLE_CODE") true
                    }
                    if (decided == null) {
                        // held: it falls asleep
                        haptic(); calmJob?.cancel(); touchLook = null; mood = CloudMood.Sleep; onReact?.invoke("sleep")
                        boing(0.92f)
                        do { val ev = awaitPointerEvent() } while (ev.changes.any { it.pressed })
                        return@awaitEachGesture
                    }
                    if (!moved) {
                        touchLook = null
                        val now = System.currentTimeMillis()
                        taps.addLast(now); while (taps.isNotEmpty() && now - taps.first() > 1800) taps.removeFirst()
                        haptic()
                        when {
                            wasAsleep -> { taps.clear(); onReact?.invoke("wake"); set(CloudMood.Surprised, 900); scope.launch { jump.animateTo(-0.22f, tween(90)); jump.animateTo(0f, tween(110)); boing(0.8f) } }
                            taps.size >= 5 || mood == CloudMood.Angry -> { if (mood != CloudMood.Angry) onReact?.invoke("angry"); set(CloudMood.Angry, 2600); wobble(0.05f); boing() }
                            taps.size >= 2 && now - taps[taps.size - 2] < 320 -> { set(CloudMood.Wink, 1100); boing(0.9f) }
                            else -> tapReaction()
                        }
                        return@awaitEachGesture
                    }
                    // the finger moved: it stretches after it; moved back and forth: it's being petted
                    if (wasAsleep) set(CloudMood.Surprised, 600)
                    while (true) {
                        val ev = awaitPointerEvent()
                        val ch = ev.changes.firstOrNull() ?: break
                        vt.addPosition(ch.uptimeMillis, ch.position)
                        if (!ch.pressed) break
                        ch.consume()
                        val d = ch.position - first.position
                        touchLook = look(ch.position)
                        scope.launch { pullX.snapTo((d.x / size.width) * 0.22f); pullY.snapTo((d.y / size.height) * 0.22f) }
                        val step = ch.position.x - lastX; lastX = ch.position.x
                        travel += kotlin.math.abs(step)
                        val nd = if (step > 0) 1 else if (step < 0) -1 else dir
                        if (nd != dir && run > size.width * 0.12f) {
                            turns++; run = 0f
                            if (turns >= 2) {
                                if (mood != CloudMood.Love) { haptic(); dev.kodorun.pocket.data.Sounds.play(dev.kodorun.pocket.data.Sounds.S.Pet); onReact?.invoke("pet"); Graph.prefs.petCount = ((Graph.prefs.petCount.toIntOrNull() ?: 0) + 1).toString() }
                                set(CloudMood.Love, 1600); heart()
                            }
                        }
                        if (nd != dir) run = 0f
                        dir = nd; run += kotlin.math.abs(step)
                    }
                    touchLook = null
                    val v = vt.calculateVelocity()
                    when {
                        turns >= 2 -> { heart(); heart() }
                        // flicked up: a jump
                        v.y < -1400f && kotlin.math.abs(v.y) > kotlin.math.abs(v.x) -> scope.launch {
                            set(CloudMood.Happy, 900)
                            pullY.animateTo(0f, tween(60))
                            jump.animateTo(-0.55f, tween(150, easing = androidx.compose.animation.core.LinearOutSlowInEasing))
                            jump.animateTo(0f, tween(140, easing = androidx.compose.animation.core.FastOutLinearInEasing))
                            boing(0.78f)
                        }
                        else -> if (mood == CloudMood.Idle || mood == CloudMood.Surprised) set(CloudMood.Happy, 700)
                    }
                    // released: it springs back
                    scope.launch { pullX.animateTo(0f, spring(0.35f, 700f)) }
                    scope.launch { pullY.animateTo(0f, spring(0.35f, 700f)) }
                    } finally { MascotGrab.held = false }
                }
            }),
    ) {
        // the cloud is centered; rain, "z" and hearts are drawn beyond the canvas edges
        val frame = frameS.value
        val blinkT = idleMotion?.blink?.value ?: 0f
        val lookT = idleMotion?.look?.value ?: 0f
        val bob = idleMotion?.bob?.value ?: 0f
        val w = minOf(size.width * 0.9f, size.height * 0.85f * CW / CH)
        val k = w / CW
        val step = floor(26f * k).coerceAtLeast(1f)          // the cloud's "pixel"
        val lift = if (mood == CloudMood.Sleep) 0f else bob * step * 1.5f
        val x = (size.width - w) / 2
        val y = (size.height - CH * k) / 2 + step * 0.75f - lift
        // at night or on low battery it's drowsy, but not while you type to it
        val shown = if (mood == CloudMood.Idle && (night || lowBattery) && !watching) CloudMood.Drowsy else mood
        val tl = touchLook
        val eyeDx = when {
            tl != null -> tl.x * 0.035f
            listening -> 0.035f
            // the side menu comes out from the left: its eyes follow it
            interactive && drawerOut > 0.02f -> -0.045f * drawerOut
            thinking || watching -> 0f
            else -> (lookT * 0.03f + tiltA * 0.03f + dartX.value * 0.035f).coerceIn(-0.045f, 0.045f)
        }
        drawIconCloud(
            x, y, w, shown, eyeDx, if (blinkT > 0.5f && tl == null) 1f else 0f, if (c.isDark) c.bg else INK,
            eyeDy = if (tl != null) tl.y * 0.05f else if (listening) 0.07f else down * 0.07f + dartY.value * 0.04f, outline = if (c.isDark) null else INK,
        )

        val bottom = y + CH * k
        if (thinking) for (i in 0..3) {
            val s = (frame + i * 3) % 6
            if (s < 5) drawRect(GREY.copy(alpha = 1f - s * 0.18f), Offset(x + (110f + i * 170f) * k, bottom + (s * 1.4f + 0.6f) * step), Size(step, step * 1.6f))
        }
        // Vector Pocket Fox breathes calmly while idle; skip blocky pixel Zs over the emblem
        // woke up: "!" above its head
        if (mood == CloudMood.Surprised) {
            val ex = x + w * 0.86f; val ey = y - step * 6
            drawRect(Color(LILAC), Offset(ex, ey), Size(step, step * 3)); drawRect(Color(LILAC), Offset(ex, ey + step * 4), Size(step, step))
        }
        // dizzy: a dot runs in a circle above its head
        if (mood == CloudMood.Dizzy) {
            val a = frame * 1.3f
            for (n in 0..2) {
                val ang = a + n * 2.1f
                drawRect(GREY, Offset(x + w * 0.5f + kotlin.math.cos(ang) * w * 0.28f - step / 2, y - step * 2.5f + kotlin.math.sin(ang) * step * 1.2f), Size(step, step))
            }
        }
        // Keep Pocket Fox silhouette crystal-clean without blocking pixel hats over the emblem
        if (listening) {
            val lv = MascotSignals.level.coerceIn(0f, 1f)
            listOf(0.6f, 1f, 0.75f).forEachIndexed { i, f ->
                val hgt = floor(step * (1 + (lv * f * 4 + ((frame + i) % 3) * 0.5f)))
                drawRect(Color(LILAC), Offset(x + w + step * (0.6f + i * 1.6f), y - hgt + step * 2), Size(step, hgt))
            }
        }
        // particles: hearts and notes float up, sparkles flash around, drops fall, "?" hangs above its head
        val hs = step * 0.8f
        hearts.forEach { b ->
            val age = ((clock - b.born).toFloat() / b.life).coerceIn(0f, 1f)
            if (clock < b.born) return@forEach
            val fall = CH * k * 1.4f
            val conf = listOf(Color(LILAC), Color(0xFFF2C94C), Color(0xFFF08DB0), Color(0xFF7FD1C7))
            val (px, py, col) = when (b.kind) {
                'f' -> Triple(floor(x + b.x * w + kotlin.math.sin(age * 6f + b.x * 9f) * step), floor(y - CH * k * 0.5f + age * fall), (if (c.isDark) Color.White else Color(0xFF8FA8C8)).copy(alpha = 0.75f * (1f - age)))
                'c' -> Triple(floor(x + b.x * w + kotlin.math.sin(age * 10f + b.x * 31f) * step * 1.5f), floor(y - CH * k * 0.5f + age * fall), conf[((b.x * 997).toInt() and 3)].copy(alpha = 1f - age * age))
                'l' -> Triple(floor(x + b.x * w + kotlin.math.sin(age * 7f + b.x * 13f) * step * 2f), floor(y - CH * k * 0.4f + age * fall), Color(0xFFE09A4F).copy(alpha = 0.9f * (1f - age)))
                'b' -> Triple(floor(x - w * 0.4f + age * w * 1.8f), floor(y - step * 4 + kotlin.math.sin(age * 12f) * step * 1.5f), GREY.copy(alpha = if (age < 0.85f) 0.9f else (1f - age) * 6f))
                'z' -> Triple(floor(x + b.x * w), floor(y - step * 5 - age * step * 2), Color(0xFFF2C94C).copy(alpha = 1f - age * age))
                's' -> Triple(floor(x + b.x * w - step), floor(y + (if (b.x in 0.3f..0.7f) -step * 3 else CH * k * 0.35f) - age * step * 2), Color(LILAC).copy(alpha = if (age < 0.5f) 1f else 2f - age * 2))
                'd' -> Triple(floor(x + b.x * w), floor(y + CH * k + age * CH * k * 0.9f), GREY.copy(alpha = 1f - age))
                'q' -> Triple(floor(x + b.x * w), floor(y - step * 6), Color(LILAC).copy(alpha = if (age < 0.8f) 1f else 5f - age * 5))
                else -> Triple(floor(x + b.x * w + kotlin.math.sin(age * 9f + b.x * 20f) * step), floor(y - step - age * CH * k * 0.9f), (if (b.kind == 'n') GREY else Color(LILAC)).copy(alpha = 1f - age * age))
            }
            val pic = when (b.kind) {
                'n' -> NOTE; 's' -> STAR; 'd' -> DROP; 'q' -> QUESTION; 'f' -> FLAKE; 'c' -> if ((clock / 150) % 2 == 0L) CONF_A else CONF_B
                'l' -> LEAF; 'b' -> if ((clock / 120) % 2 == 0L) BAT_A else BAT_B; 'z' -> BOLT; else -> HEART
            }
            pic.forEachIndexed { r, row -> row.forEachIndexed { cI, ch -> if (ch == 'x') drawRect(col, Offset(px + cI * hs, py + r * hs), Size(hs, hs)) } }
        }
    }
}

/** A particle by the mascot: [kind] h heart, n note, s sparkle, d drop, q "?"; [x] is a share of the cloud's width. */
class Bit(val kind: Char, val x: Float, val born: Long, val life: Long = when (kind) { 'd' -> 600; 'z' -> 800; 'f', 'c', 'b', 'l' -> 2200; else -> 900 })

/** A finger is on the mascot: the drawer doesn't open by swipe meanwhile. */
object MascotGrab { var held by mutableStateOf(false) }

private val HEART = listOf(".x.x.", "xxxxx", "xxxxx", ".xxx.", "..x..")
private val NOTE = listOf("..xx", "..x.", "..x.", "xxx.", "xx..")
private val STAR = listOf(".x.", "xxx", ".x.")
private val DROP = listOf("x", "x")
private val QUESTION = listOf("xxx", "..x", ".xx", "...", ".x.")
private val FLAKE = listOf("x")
private val CONF_A = listOf("x", "x")
private val CONF_B = listOf("xx")
private val LEAF = listOf(".x", "xx", "x.")
private val BAT_A = listOf("x...x", "xx.xx", ".xxx.")
private val BAT_B = listOf(".xxx.", "xx.xx", "x...x")
private val BOLT = listOf(".x", "xx", "x.")
// sleeping "Z" in three sizes: a full top and bottom with a clean diagonal, so it doesn't read as "I" or "H"
private val SLEEP_Z = listOf(
    listOf("xxxxx", "...x.", "..x..", ".x...", "xxxxx"),
    listOf("xxxxxx", "....x.", "...x..", "..x...", ".x....", "xxxxxx"),
    listOf("xxxxxxx", ".....x.", "....x..", "...x...", "..x....", ".x.....", "xxxxxxx"),
)

// ---------- pixel colors ----------

// lilac for the mascot's sparks and hearts
private const val LILAC = 0xFF9F9DF2.toInt()

private fun mix(a: Int, b: Int, k: Float): Int {
    fun ch(s: Int) = (((a shr s) and 255) * (1 - k) + ((b shr s) and 255) * k).roundToInt()
    return (255 shl 24) or (ch(16) shl 16) or (ch(8) shl 8) or ch(0)
}

private fun IntArray.toImage(w: Int, h: Int): ImageBitmap = Bitmap.createBitmap(this, w, h, Bitmap.Config.ARGB_8888).asImageBitmap()

private fun DrawScope.pixels(img: ImageBitmap, x: Float, y: Float, px: Float) = drawImage(
    img, IntOffset.Zero, IntSize(img.width, img.height),
    IntOffset(x.roundToInt(), y.roundToInt()), IntSize((img.width * px).roundToInt(), (img.height * px).roundToInt()),
    filterQuality = FilterQuality.None,
)

/**
 * KodoPocket drafting blueprint & obsidian studio backdrop (replaces friend's pixel-cloud sky).
 */
object CloudBackdrop {
    @Composable
    fun Modifier.backdrop(bg: Color, dark: Boolean, variant: String, topOnly: Boolean): Modifier {
        val c = Oc.c
        val lookId = Oc.look.id
        return this.drawWithCache {
            onDrawBehind {
                drawRect(bg)
                if (lookId == "terminal") return@onDrawBehind
                val step = 40.dp.toPx()
                val majorAlpha = if (lookId == "blueprint") (if (dark) 0.11f else 0.08f) else (if (dark) 0.045f else 0.035f)
                val minorAlpha = if (lookId == "blueprint") (if (dark) 0.055f else 0.04f) else (if (dark) 0.022f else 0.018f)
                val gridColor = if (lookId == "blueprint") c.accent else c.textDim
                val sw = 1.dp.toPx()
                var x = 0f
                var idx = 0
                while (x <= size.width) {
                    drawLine(gridColor.copy(alpha = if (idx % 4 == 0) majorAlpha else minorAlpha), Offset(x, 0f), Offset(x, size.height), strokeWidth = sw)
                    x += step; idx++
                }
                var y = 0f
                var idy = 0
                val maxH = if (topOnly) size.height else size.height * 0.45f
                while (y <= maxH) {
                    drawLine(gridColor.copy(alpha = if (idy % 4 == 0) majorAlpha else minorAlpha), Offset(0f, y), Offset(size.width, y), strokeWidth = sw)
                    y += step; idy++
                }
                if (topOnly) {
                    drawCircle(
                        brush = androidx.compose.ui.graphics.Brush.radialGradient(
                            colors = listOf(c.accent.copy(alpha = if (dark) 0.11f else 0.06f), Color.Transparent),
                            center = Offset(size.width * 0.86f, size.height * 0.12f),
                            radius = size.width * 0.85f,
                        ),
                        radius = size.width * 0.85f,
                        center = Offset(size.width * 0.86f, size.height * 0.12f),
                    )
                }
            }
        }
    }
}

fun Modifier.cloudBackdrop(variant: String = "home", topOnly: Boolean = false): Modifier = composed {
    with(CloudBackdrop) { backdrop(Oc.c.bg, Oc.c.isDark, variant, topOnly) }
}

@Composable
internal fun CloudIntro(t: Float, exit: Float = 0f) {
    val c = Oc.c
    val a = 1f - exit.coerceIn(0f, 1f)
    Canvas(Modifier.fillMaxSize()) {
        drawRect(c.bg.copy(alpha = a))
        val w = size.width * 0.34f
        drawIconCloud((size.width - w) / 2f, (size.height - w * CH / CW) / 2f, w, if (t > 0.7f) CloudMood.Happy else CloudMood.Idle, 0f, 0f, c.accent)
    }
}

// ---------- agent work: mini Pocket Fox indicator ----------

private class MiniInk(val body: Color, val ear: Color, val eye: Color, val accent: Color, val ok: Color, val dim: Color)

@Composable
private fun miniInk(): MiniInk {
    val c = Oc.c
    return MiniInk(
        body = Color(0xFFF8FAFC),
        ear = c.accent,
        eye = COBALT,
        accent = c.accent,
        ok = c.ok,
        dim = c.textDim,
    )
}

/**
 * Draws a crisp mini geometric Pocket Fox head at normalized box [cx], [cy], width [s].
 */
private fun DrawScope.drawMiniFoxHead(
    cx: Float,
    cy: Float,
    s: Float,
    ink: MiniInk,
    eyeDx: Float = 0f,
    happy: Boolean = false,
    squint: Boolean = false,
    lookUp: Boolean = false,
) {
    val sw = (s * 0.08f).coerceAtLeast(1.2f)
    val head = Path().apply {
        moveTo(cx - s * 0.42f, cy + s * 0.12f)
        lineTo(cx - s * 0.34f, cy - s * 0.42f)
        lineTo(cx - s * 0.12f, cy - s * 0.18f)
        lineTo(cx + s * 0.12f, cy - s * 0.18f)
        lineTo(cx + s * 0.34f, cy - s * 0.42f)
        lineTo(cx + s * 0.42f, cy + s * 0.12f)
        quadraticTo(cx, cy + s * 0.44f, cx - s * 0.42f, cy + s * 0.12f)
        close()
    }
    drawPath(head, ink.body)
    drawPath(head, INK, style = Stroke(sw, join = StrokeJoin.Round))
    val eL = Path().apply {
        moveTo(cx - s * 0.28f, cy - s * 0.28f); lineTo(cx - s * 0.30f, cy - s * 0.05f); lineTo(cx - s * 0.14f, cy - s * 0.12f); close()
    }
    val eR = Path().apply {
        moveTo(cx + s * 0.28f, cy - s * 0.28f); lineTo(cx + s * 0.30f, cy - s * 0.05f); lineTo(cx + s * 0.14f, cy - s * 0.12f); close()
    }
    drawPath(eL, ink.ear)
    drawPath(eR, ink.ear)
    val ey = cy + (if (lookUp) -s * 0.04f else s * 0.05f)
    val esw = (s * 0.09f).coerceAtLeast(1.3f)
    listOf(-0.16f, 0.16f).forEach { ox ->
        val ex = cx + s * ox + eyeDx * s * 0.08f
        when {
            squint -> drawLine(ink.eye, Offset(ex - s * 0.07f, ey), Offset(ex + s * 0.07f, ey), strokeWidth = esw, cap = StrokeCap.Round)
            happy -> {
                val p = Path().apply {
                    moveTo(ex - s * 0.08f, ey + s * 0.03f)
                    quadraticTo(ex, ey - s * 0.09f, ex + s * 0.08f, ey + s * 0.03f)
                }
                drawPath(p, ink.eye, style = Stroke(esw, cap = StrokeCap.Round))
            }
            else -> drawCircle(ink.eye, radius = s * 0.065f, center = Offset(ex, ey))
        }
    }
    drawCircle(INK, radius = (s * 0.055f).coerceAtLeast(1.2f), center = Offset(cx, cy + s * 0.20f))
}

/** Compact animated Pocket Fox work indicator. */
@Composable
fun CloudWorkGlyph(work: Work, size: androidx.compose.ui.unit.Dp) {
    val ink = miniInk()
    val fS = rememberSteps(if (work == Work.Wait) 260 else 150)
    Canvas(Modifier.size(width = size * 1.35f, height = size)) {
        val f = fS.value
        val s = this.size.height * 0.84f
        val cx = this.size.height * 0.48f
        val cy = this.size.height * 0.54f
        val look = kotlin.math.sin(f * 0.7f)
        drawMiniFoxHead(
            cx, cy, s, ink,
            eyeDx = look,
            happy = false,
            squint = work == Work.Wait,
            lookUp = work == Work.Think || work == Work.Other,
        )
        val dotX = this.size.width * 0.84f
        val pulse = (f % 4)
        for (i in 0..2) {
            val col = if (i == pulse % 3) ink.accent else ink.dim.copy(alpha = 0.35f)
            val dy = when (work) {
                Work.Run, Work.Edit, Work.Write -> ((f + i) % 4) * s * 0.11f - s * 0.16f
                else -> (i - 1) * s * 0.18f
            }
            drawCircle(col, radius = (s * 0.075f).coerceAtLeast(1.5f), center = Offset(dotX, cy + dy))
        }
    }
}

/** KodoPocket active agent status row with animated Pocket Fox + dots. */
@Composable
internal fun CloudThinking(work: Work, modifier: Modifier) {
    val c = Oc.c
    val dots = rememberSteps(420).value % 4
    androidx.compose.foundation.layout.Row(modifier.padding(vertical = 2.dp), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
        CloudWorkGlyph(work, 30.dp)
        androidx.compose.foundation.layout.Spacer(Modifier.width(10.dp))
        Txt(work.label + ".".repeat(dots), size = 15.sp, color = c.textDim)
    }
}

/** Mini Pocket Fox outcome glyph: happy arches + emerald sparks on success, squint + alert dot on failure. */
@Composable
fun CloudOutcomeGlyph(ok: Boolean, size: androidx.compose.ui.unit.Dp) {
    val ink = miniInk()
    val fS = rememberSteps(180)
    Canvas(Modifier.size(width = size * 1.35f, height = size)) {
        val f = fS.value
        val s = this.size.height * 0.84f
        val cx = this.size.height * 0.48f
        val cy = this.size.height * 0.54f
        drawMiniFoxHead(cx, cy, s, ink, happy = ok, squint = !ok)
        val col = if (ok) ink.ok else Color(0xFFEF4444)
        val off = (f % 4) * s * 0.07f
        drawCircle(col, radius = (s * 0.09f).coerceAtLeast(1.5f), center = Offset(this.size.width * 0.85f, cy - off))
    }
}

/** Static mini Pocket Fox emblem for headers & thinking chips. */
@Composable
fun MiniCloudIcon(size: androidx.compose.ui.unit.Dp) {
    val ink = miniInk()
    Canvas(Modifier.size(size)) {
        drawMiniFoxHead(this.size.width / 2f, this.size.height * 0.54f, this.size.minDimension * 0.92f, ink, happy = true)
    }
}

// ---------- anonymous stealth pocket fox ----------

/**
 * Stealth wireframe Pocket Fox for incognito chats: dashed outline, ears, curved stealth eyes.
 */
@Composable
fun GhostCloud(size: androidx.compose.ui.unit.Dp, active: Boolean = true, eyesLook: Boolean = false, blinks: Boolean = true) {
    val c = Oc.c
    val line = if (active) c.accent else c.textDim
    val eye = if (active) c.accent else c.textDim
    val t = rememberInfiniteTransition(label = "ghost")
    val blinkT by t.animateFloat(0f, 1f, infiniteRepeatable(keyframes { durationMillis = 5200; 0f at 0; 0f at 4900; 1f at 4980; 1f at 5080; 0f at 5160 }), label = "gblink")
    Canvas(Modifier.size(width = size, height = size * CH / CW)) {
        val k = this.size.width / CW
        val sw = (this.size.width / 20f).coerceAtLeast(1.5f)
        fun px(v: Float) = v * k
        fun py(v: Float) = v * k
        val dash = sw * 1.8f
        val outline = Path().apply {
            moveTo(px(160f), py(270f))
            lineTo(px(120f), py(190f))
            lineTo(px(200f), py(20f))
            lineTo(px(300f), py(96f))
            lineTo(px(448f), py(96f))
            lineTo(px(548f), py(20f))
            lineTo(px(628f), py(190f))
            lineTo(px(588f), py(270f))
            lineTo(px(588f), py(396f))
            lineTo(px(374f), py(500f))
            lineTo(px(160f), py(396f))
            close()
        }
        drawPath(
            outline, line,
            style = Stroke(sw, join = StrokeJoin.Round, pathEffect = PathEffect.dashPathEffect(floatArrayOf(dash, dash * 0.75f))),
        )
        val dx = if (eyesLook) px(22f) else 0f
        val closed = blinks && blinkT > 0.5f
        listOf(278f, 470f).forEach { baseCx ->
            val cx = px(baseCx) + dx
            val cy = py(184f)
            if (closed) {
                drawLine(eye, Offset(cx - px(32f), cy), Offset(cx + px(32f), cy), strokeWidth = sw * 1.1f, cap = StrokeCap.Round)
            } else {
                val arch = Path().apply {
                    moveTo(cx - px(36f), cy + py(8f))
                    quadraticTo(cx, cy - py(26f), cx + px(36f), cy + py(8f))
                }
                drawPath(arch, eye, style = Stroke(sw * 1.15f, cap = StrokeCap.Round))
            }
        }
    }
}

/** Compact stealth toggle button for inside KodoRootHeader's grouped glass pill. */
@Composable
fun GhostToggleCompact(active: Boolean, onClick: () -> Unit) {
    val c = Oc.c
    androidx.compose.foundation.layout.Box(
        Modifier.size(32.dp)
            .clip(androidx.compose.foundation.shape.CircleShape)
            .then(
                if (active) Modifier.background(c.accent.copy(alpha = 0.18f))
                    .border(0.9.dp, c.accent, androidx.compose.foundation.shape.CircleShape)
                else Modifier,
            )
            .tap(scale = 0.92f, onClick = onClick),
        contentAlignment = androidx.compose.ui.Alignment.Center,
    ) { GhostCloud(20.dp, active, blinks = false) }
}

/** Round Glisse glass header button toggling incognito stealth mode. */
@Composable
fun GhostCloudButton(active: Boolean, onClick: () -> Unit) {
    val c = Oc.c
    androidx.compose.foundation.layout.Box(
        Modifier.size(44.dp)
            .then(
                if (active) Modifier.clip(androidx.compose.foundation.shape.CircleShape)
                    .background(c.accent.copy(alpha = 0.16f))
                    .border(1.dp, c.accent, androidx.compose.foundation.shape.CircleShape)
                else Modifier.glisseGlass(
                    androidx.compose.foundation.shape.CircleShape,
                    shadowElevation = 4.dp,
                ),
            )
            .tap(onClick = onClick),
        contentAlignment = androidx.compose.ui.Alignment.Center,
    ) { GhostCloud(24.dp, active, blinks = false) }
}
