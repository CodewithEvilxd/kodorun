package dev.kodorun.pocket.ui.theme

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.runtime.Composable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * Apple iOS 26 / Glisse Liquid Glass design tokens & Compose surface modifiers.
 * Mirrors the exact luminance, frosted surface opacity, specular rim highlights,
 * edge hairlines, and active semantic tones from glisse (0kzh/glisse).
 */
class GlisseTokens(
    val isDark: Boolean,
    val glass: Color,
    val glassElevated: Color,
    val fieldGlass: Color,
    val rimTop: Color,
    val rimMid: Color,
    val rimBottom: Color,
    val outerEdge: Color,
    val innerSheenTop: Color,
    val segmentTrack: Color,
    val segmentThumb: Color,
    val separator: Color,
    val iosGreen: Color,
    val iosBlue: Color,
    val iosRed: Color,
    val shadowAmbient: Color,
    val shadowSpot: Color,
)

object Glisse {
    val Light = GlisseTokens(
        isDark = false,
        glass = Color(0xFFFFFFFF).copy(alpha = 0.78f),
        glassElevated = Color(0xFFFAFAFC).copy(alpha = 0.92f),
        fieldGlass = Color(0xFFFCFCFC).copy(alpha = 0.72f),
        rimTop = Color.White.copy(alpha = 0.95f),
        rimMid = Color.Black.copy(alpha = 0.06f),
        rimBottom = Color.White.copy(alpha = 0.70f),
        outerEdge = Color.Black.copy(alpha = 0.08f),
        innerSheenTop = Color.White.copy(alpha = 0.42f),
        segmentTrack = Color(0xFF767680).copy(alpha = 0.14f),
        segmentThumb = Color.White,
        separator = Color(0xFF3C3C43).copy(alpha = 0.14f),
        iosGreen = Color(0xFF34C759),
        iosBlue = Color(0xFF007AFF),
        iosRed = Color(0xFFFF383C),
        shadowAmbient = Color(0xFF191923).copy(alpha = 0.08f),
        shadowSpot = Color(0xFF191923).copy(alpha = 0.14f),
    )

    val Dark = GlisseTokens(
        isDark = true,
        glass = Color(0xFF22232A).copy(alpha = 0.78f),
        glassElevated = Color(0xFF1C1C21).copy(alpha = 0.90f),
        fieldGlass = Color(0xFF2B2D36).copy(alpha = 0.68f),
        rimTop = Color.White.copy(alpha = 0.28f),
        rimMid = Color.White.copy(alpha = 0.06f),
        rimBottom = Color.White.copy(alpha = 0.14f),
        outerEdge = Color.White.copy(alpha = 0.10f),
        innerSheenTop = Color.White.copy(alpha = 0.07f),
        segmentTrack = Color(0xFF767680).copy(alpha = 0.24f),
        segmentThumb = Color(0xFF636366).copy(alpha = 0.62f),
        separator = Color(0xFFEBEBF5).copy(alpha = 0.14f),
        iosGreen = Color(0xFF30D158),
        iosBlue = Color(0xFF0A84FF),
        iosRed = Color(0xFFFF453A),
        shadowAmbient = Color.Black.copy(alpha = 0.32f),
        shadowSpot = Color.Black.copy(alpha = 0.46f),
    )

    val t: GlisseTokens
        @Composable @ReadOnlyComposable
        get() = if (Oc.c.isDark) Dark else Light
}

/**
 * Applies Glisse Apple Liquid Glass styling: subtle ambient shadow, translucent frosted fill,
 * delicate top internal sheen gradient, and a directional specular rim hairline border.
 */
@Composable
fun Modifier.glisseGlass(
    shape: Shape,
    elevated: Boolean = false,
    field: Boolean = false,
    shadowElevation: Dp = 8.dp,
    tint: Color? = null,
): Modifier {
    val c = Oc.c
    if (Oc.terminal) {
        return this.clip(shape).background(c.surface).border(1.dp, c.border, shape)
    }
    val g = Glisse.t
    val baseFill = tint ?: when {
        field -> g.fieldGlass
        elevated -> g.glassElevated
        else -> g.glass
    }
    val fillBrush = Brush.verticalGradient(
        listOf(
            androidx.compose.ui.graphics.lerp(baseFill, Color.White, if (g.isDark) 0.05f else 0.18f),
            baseFill,
        ),
    )
    val rimBrush = Brush.linearGradient(
        0.0f to g.rimTop,
        0.42f to g.rimMid,
        0.65f to g.outerEdge,
        1.0f to g.rimBottom,
    )
    return this
        .then(
            if (shadowElevation > 0.dp) {
                Modifier.shadow(
                    elevation = shadowElevation,
                    shape = shape,
                    clip = false,
                    ambientColor = g.shadowAmbient,
                    spotColor = g.shadowSpot,
                )
            } else Modifier,
        )
        .clip(shape)
        .background(fillBrush)
        .border(width = 0.9.dp, brush = rimBrush, shape = shape)
}
