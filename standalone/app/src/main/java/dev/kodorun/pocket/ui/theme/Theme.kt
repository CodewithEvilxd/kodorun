package dev.kodorun.pocket.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.R

/**
 * Semantic color tokens for KodoPocket themes.
 */
class OcColors(
    val isDark: Boolean,
    val bg: Color,
    val surface: Color,
    val surfaceHigh: Color,
    val text: Color,
    val textDim: Color,
    val border: Color,
    val accent: Color,
    val link: Color,
    val toggleOn: Color,
    val progressTrack: Color,
    val progressFill: Color,
    val danger: Color,
    val ok: Color,
    val warn: Color,
    val userBubble: Color,
    val codeBg: Color,
    val scrim: Color,
)

/** KodoPocket Signature Apple iOS Obsidian Glass (default dark) */
val DarkColors = OcColors(
    isDark = true,
    bg = Color(0xFF0A0B0E), surface = Color(0xFF191B22), surfaceHigh = Color(0xFF252832),
    text = Color(0xFFF8FAFC), textDim = Color(0xFF9EA6B8), border = Color(0xFF2B2F3C),
    accent = Color(0xFF0A84FF), link = Color(0xFF4DA6FF), toggleOn = Color(0xFF30D158),
    progressTrack = Color(0xFF14223C), progressFill = Color(0xFF0A84FF),
    danger = Color(0xFFFF453A), ok = Color(0xFF30D158), warn = Color(0xFFFF9F0A),
    userBubble = Color(0xFF142342), codeBg = Color(0xFF111319), scrim = Color(0x99000000),
)

/** KodoPocket Apple iOS Liquid Glass Light Canvas: iOS grouped canvas #F2F2F7 + white glass cards + Apple Cobalt #007AFF */
val LightColors = OcColors(
    isDark = false,
    bg = Color(0xFFF2F2F7), surface = Color(0xFFFFFFFF), surfaceHigh = Color(0xFFE5E5EA),
    text = Color(0xFF000000), textDim = Color(0xFF575760), border = Color(0xFFD6D6DC),
    accent = Color(0xFF0055FF), link = Color(0xFF007AFF), toggleOn = Color(0xFF34C759),
    progressTrack = Color(0xFFDCE8FF), progressFill = Color(0xFF007AFF),
    danger = Color(0xFFFF383C), ok = Color(0xFF34C759), warn = Color(0xFFFF9500),
    userBubble = Color(0xFFE3ECFF), codeBg = Color(0xFFE9EBF0), scrim = Color(0x52000000),
)

/** Drafting Blueprint (technical obsidian navy / alabaster cobalt). */
val BlueprintDark = OcColors(
    isDark = true,
    bg = Color(0xFF070B14), surface = Color(0xFF0D1424), surfaceHigh = Color(0xFF152038),
    text = Color(0xFFF1F5F9), textDim = Color(0xFF94A8CA), border = Color(0xFF1E2D4A),
    accent = Color(0xFF38BDF8), link = Color(0xFF60A5FA), toggleOn = Color(0xFF0055FF),
    progressTrack = Color(0xFF0B1C3D), progressFill = Color(0xFF38BDF8),
    danger = Color(0xFFFB7185), ok = Color(0xFF34D399), warn = Color(0xFFFBBF24),
    userBubble = Color(0xFF112142), codeBg = Color(0xFF090E1B), scrim = Color(0xA6030712),
)

val BlueprintLight = OcColors(
    isDark = false,
    bg = Color(0xFFF8FAFC), surface = Color(0xFFFFFFFF), surfaceHigh = Color(0xFFEFF6FF),
    text = Color(0xFF0F172A), textDim = Color(0xFF475569), border = Color(0xFFCBD5E1),
    accent = Color(0xFF0055FF), link = Color(0xFF0055FF), toggleOn = Color(0xFF0055FF),
    progressTrack = Color(0xFFDBEAFE), progressFill = Color(0xFF0055FF),
    danger = Color(0xFFE11D48), ok = Color(0xFF059669), warn = Color(0xFFD97706),
    userBubble = Color(0xFFDBEAFE), codeBg = Color(0xFFF1F5F9), scrim = Color(0x660F172A),
)

/** Compact IDE Desktop look. */
val DesktopDark = OcColors(
    isDark = true,
    bg = Color(0xFF111318), surface = Color(0xFF181B22), surfaceHigh = Color(0xFF222732),
    text = Color(0xFFECEFF4), textDim = Color(0xFF94A3B8), border = Color(0xFF2A303D),
    accent = Color(0xFF3B82F6), link = Color(0xFF60A5FA), toggleOn = Color(0xFF3B82F6),
    progressTrack = Color(0xFF0F1F44), progressFill = Color(0xFF3B82F6),
    danger = Color(0xFFF87171), ok = Color(0xFF34D399), warn = Color(0xFFFBBF24),
    userBubble = Color(0xFF1D2433), codeBg = Color(0xFF0D0F14), scrim = Color(0x99000000),
)

val DesktopLight = OcColors(
    isDark = false,
    bg = Color(0xFFFAFAFC), surface = Color(0xFFFFFFFF), surfaceHigh = Color(0xFFEFEFF4),
    text = Color(0xFF111827), textDim = Color(0xFF575D6B), border = Color(0xFFE2E8F0),
    accent = Color(0xFF0055FF), link = Color(0xFF0055FF), toggleOn = Color(0xFF0055FF),
    progressTrack = Color(0xFFDBEAFE), progressFill = Color(0xFF0055FF),
    danger = Color(0xFFDC2626), ok = Color(0xFF16A34A), warn = Color(0xFFD97706),
    userBubble = Color(0xFFEFF6FF), codeBg = Color(0xFFF3F4F6), scrim = Color(0x66000000),
)

/** Obsidian Terminal: pitch-black OLED + monospace developer craft. */
val TerminalDark = OcColors(
    isDark = true,
    bg = Color(0xFF06070A), surface = Color(0xFF0D1017), surfaceHigh = Color(0xFF171C26),
    text = Color(0xFFF1F5F9), textDim = Color(0xFF8E9BAA), border = Color(0xFF242B38),
    accent = Color(0xFF0A84FF), link = Color(0xFF4DA6FF), toggleOn = Color(0xFF0A84FF),
    progressTrack = Color(0xFF0E1D3B), progressFill = Color(0xFF0A84FF),
    danger = Color(0xFFEF4444), ok = Color(0xFF10B981), warn = Color(0xFFF59E0B),
    userBubble = Color(0xFF121A2B), codeBg = Color(0xFF0B0E14), scrim = Color(0x99000000),
)

val TerminalLight = OcColors(
    isDark = false,
    bg = Color(0xFFFFFFFF), surface = Color(0xFFF4F6FA), surfaceHigh = Color(0xFFE5EAF3),
    text = Color(0xFF0F172A), textDim = Color(0xFF576375), border = Color(0xFFCBD5E1),
    accent = Color(0xFF0055FF), link = Color(0xFF0055FF), toggleOn = Color(0xFF0055FF),
    progressTrack = Color(0xFFDBEAFE), progressFill = Color(0xFF0055FF),
    danger = Color(0xFFDC2626), ok = Color(0xFF138A3F), warn = Color(0xFFC25E00),
    userBubble = Color(0xFFE8F0FE), codeBg = Color(0xFFF1F5F9), scrim = Color(0x66000000),
)

val InterFamily = FontFamily(
    Font(R.font.inter_regular, FontWeight.Normal),
    Font(R.font.inter_medium, FontWeight.Medium),
    Font(R.font.inter_semibold, FontWeight.SemiBold),
    Font(R.font.inter_semibold, FontWeight.Bold),
)

val SerifFamily = FontFamily(
    Font(R.font.source_serif_regular, FontWeight.Normal),
    Font(R.font.source_serif_semibold, FontWeight.Medium),
    Font(R.font.source_serif_semibold, FontWeight.SemiBold),
    Font(R.font.source_serif_semibold, FontWeight.Bold),
)
val SerifDisplay = FontFamily(Font(R.font.source_serif_display, FontWeight.Normal), Font(R.font.source_serif_semibold, FontWeight.SemiBold))

val LocalOc = staticCompositionLocalOf { DarkColors }

object Oc {
    val c: OcColors @Composable @ReadOnlyComposable get() = LocalOc.current

    val edition: String @Composable @ReadOnlyComposable get() = Looks.of(Graph.prefs.edition).id
    val terminal: Boolean @Composable @ReadOnlyComposable get() = edition == "terminal"
    val desktop: Boolean @Composable @ReadOnlyComposable get() = edition == "desktop"

    /** Current resolved KodoPocket look. */
    val look: Look @Composable @ReadOnlyComposable get() = Looks.of(Graph.prefs.edition)
    /** Clean modern surface framing used by Studio & Blueprint looks. */
    val paperLook: Boolean @Composable @ReadOnlyComposable get() = look.id == "signature" || look.id == "blueprint"
    val claudeLike: Boolean @Composable @ReadOnlyComposable get() = look.frame == "claude"

    val heading: FontFamily
        @Composable @ReadOnlyComposable get() = when (look.id) {
            "terminal" -> FontFamily.Monospace
            "blueprint" -> if (Graph.prefs.fontStyle == "system") FontFamily.Default else InterFamily
            "desktop" -> InterFamily
            else -> if (Graph.prefs.fontStyle == "default") InterFamily else FontFamily.Default
        }
    val body: FontFamily
        @Composable @ReadOnlyComposable get() = when (look.id) {
            "terminal" -> FontFamily.Monospace
            else -> if (Graph.prefs.fontStyle == "default") InterFamily else FontFamily.Default
        }
    val reply: FontFamily
        @Composable @ReadOnlyComposable get() = when (Graph.prefs.replyFont) {
            "sans" -> InterFamily
            "serif" -> SerifFamily
            "mono" -> JetBrainsMono
            else -> body
        }
    val lineK: Float get() = when (Graph.prefs.lineSpacing) { "tight" -> 0.88f; "loose" -> 1.18f; else -> 1f }
    val label: FontFamily
        @Composable @ReadOnlyComposable get() = body
    val mono: FontFamily
        @Composable @ReadOnlyComposable get() = if (look.id == "terminal" || Graph.prefs.codeFont == "mono") JetBrainsMono else Oc.body

    @Composable @ReadOnlyComposable
    fun round(r: Dp): Shape = when (look.id) {
        "terminal" -> RoundedCornerShape(0.dp)
        "desktop" -> RoundedCornerShape((r * 0.45f).coerceIn(6.dp, 14.dp))
        else -> RoundedCornerShape((r * look.radius).let { x -> look.radiusMax?.let { x.coerceAtMost(it.dp) } ?: x })
    }

    val pill: Shape
        @Composable @ReadOnlyComposable get() = when (look.id) {
            "terminal" -> RoundedCornerShape(0.dp)
            "desktop" -> RoundedCornerShape(10.dp)
            else -> look.pill?.let { RoundedCornerShape(it.dp) } ?: CircleShape
        }
}

/** Accent color options in Settings ("" uses the theme's built-in Cobalt). */
val ACCENTS = listOf(
    "" to "Cobalt Default",
    "#0055FF" to "Kodo Sapphire",
    "#10B981" to "Runtime Emerald",
    "#6366F1" to "Indigo",
    "#38BDF8" to "Sky Cyan",
    "#F59E0B" to "Amber",
    "#EC4899" to "Rose",
)

private fun parseHex(s: String): Color? = s.removePrefix("#").toLongOrNull(16)?.takeIf { s.length == 7 }?.let { Color(0xFF000000 or it) }

fun OcColors.tuned(amoled: Boolean, accentHex: String): OcColors {
    val black = amoled && isDark
    val a = parseHex(accentHex)?.let { if (isDark) it else androidx.compose.ui.graphics.lerp(it, Color.Black, 0.14f) }
    return OcColors(
        isDark = isDark,
        bg = if (black) Color.Black else bg,
        surface = if (black) Color(0xFF0D0E12) else surface,
        surfaceHigh = if (black) Color(0xFF171920) else surfaceHigh,
        text = text, textDim = textDim,
        border = if (black) Color(0xFF242834) else border,
        accent = a ?: accent, link = a ?: link, toggleOn = a ?: toggleOn,
        progressTrack = progressTrack, progressFill = a ?: progressFill,
        danger = danger, ok = ok, warn = warn,
        userBubble = if (black) Color(0xFF131926) else userBubble,
        codeBg = if (black) Color(0xFF090B0E) else codeBg,
        scrim = scrim,
    )
}

@Composable
fun OcTheme(content: @Composable () -> Unit) {
    val mode = Graph.prefs.colorMode
    val dark = when (mode) { "dark" -> true; "light" -> false; else -> isSystemInDarkTheme() }
    val look = Looks.of(Graph.prefs.edition)
    val colors = (if (dark) look.dark else look.light).tuned(Graph.prefs.amoled, Graph.prefs.accentColor)
    val scale = when (Graph.prefs.textSize) { "small" -> 0.8f; "large" -> 1f; else -> 0.90f }
    val ui = (Graph.prefs.uiScale.toFloatOrNull() ?: 100f) / 100f
    val d = LocalDensity.current
    val scheme = if (dark) darkColorScheme(
        background = colors.bg, surface = colors.surface, onSurface = colors.text, onBackground = colors.text,
        primary = colors.link, surfaceContainer = colors.bg, surfaceContainerHigh = colors.surface,
    ) else lightColorScheme(
        background = colors.bg, surface = colors.surface, onSurface = colors.text, onBackground = colors.text,
        primary = colors.link, surfaceContainer = colors.bg, surfaceContainerHigh = colors.surface,
    )
    CompositionLocalProvider(
        LocalOc provides colors,
        LocalDensity provides Density(d.density * ui, d.fontScale * scale),
    ) {
        MaterialTheme(colorScheme = scheme, content = content)
    }
}
