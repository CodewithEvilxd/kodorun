package dev.kodorun.pocket.ui.theme

import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import dev.kodorun.pocket.R
import dev.kodorun.pocket.ui.components.cloudBackdrop

/** JetBrains Mono font for terminal/code views and technical looks. */
val JetBrainsMono = FontFamily(Font(R.font.jetbrains_mono, FontWeight.Normal))
val MarkFamily = FontFamily(Font(R.font.red_hat_display_bold, FontWeight.Bold))

/**
 * KodoPocket visual themes (looks). Each theme controls colors, radii, reply framing and header tone.
 */
class Look(
    val id: String,
    val title: String,
    val sub: String,
    val dark: OcColors,
    val light: OcColors,
    val frame: String = "studio",
    val radius: Float = 1f,
    val radiusMax: Int? = null,
    val pill: Int? = null,
    val user: String = "bubble",
    val reply: String = "plain",
    val compact: Boolean = false,
    val barBg: ((OcColors) -> Color)? = null,
    val sendColor: ((OcColors) -> Color)? = null,
)

object Looks {
    val signature = Look(
        id = "signature",
        title = "KodoPocket · iOS Glass",
        sub = "Apple iOS Liquid Glass pills, specular borders & Pocket Fox studio UI",
        dark = DarkColors,
        light = LightColors,
        frame = "studio",
        radius = 1f,
        radiusMax = 24,
        user = "card",
        reply = "plain",
        compact = true,
        barBg = { it.surface },
        sendColor = { it.accent },
    )

    val blueprint = Look(
        id = "blueprint",
        title = "Drafting Blueprint",
        sub = "Crisp architectural grid lines, technical panels and electric blue",
        dark = BlueprintDark,
        light = BlueprintLight,
        frame = "studio",
        radius = 0.65f,
        radiusMax = 12,
        pill = 10,
        user = "line",
        reply = "card",
        compact = true,
        barBg = { it.surface },
        sendColor = { it.accent },
    )

    val terminal = Look(
        id = "terminal",
        title = "Obsidian Terminal",
        sub = "JetBrains Mono, sharp 0px edges, zero-distraction shell feel",
        dark = TerminalDark,
        light = TerminalLight,
        frame = "terminal",
        sendColor = { it.accent },
    )

    val desktop = Look(
        id = "desktop",
        title = "Compact IDE",
        sub = "High-density workspace cards with quick project & Git chips",
        dark = DesktopDark,
        light = DesktopLight,
        frame = "desktop",
        sendColor = { it.accent },
    )

    val all = listOf(signature, blueprint, terminal, desktop)

    val classic: Boolean get() = false

    fun of(id: String): Look = when (id) {
        "blueprint" -> blueprint
        "terminal" -> terminal
        "desktop" -> desktop
        else -> signature
    }
}

val OcColors.claudeTop: Color
    get() = if (isDark) Color(0xFF07070A) else Color(0xFFE7E5DF)

/** Legacy helper preserved so shared headers/composer adapt cleanly across KodoPocket looks. */
val String.kimiLike: Boolean get() = this == "signature" || this == "blueprint"

fun Modifier.lookBackdrop(home: Boolean = false): Modifier = cloudBackdrop("home", home)

fun Modifier.screenBackdrop(key: String): Modifier = cloudBackdrop(key, false)
