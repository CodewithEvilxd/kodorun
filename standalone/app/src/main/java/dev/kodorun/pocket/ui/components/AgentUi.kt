package dev.kodorun.pocket.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.kodorun.pocket.ui.theme.Oc

/**
 * Shared crisp squircle brand icon badge backed by @lobehub vector marks in [ProviderIcons],
 * with a clean monogram fallback for custom/unknown endpoints.
 */
@Composable
fun AgentBadge(
    providerId: String,
    accent: Color = Oc.c.link,
    title: String = providerId,
    size: Dp = 36.dp,
    corner: Dp = 10.dp,
) {
    val c = Oc.c
    val shape = RoundedCornerShape(corner)
    val vec = ProviderIcons.of(providerId)
    Box(
        Modifier.size(size).clip(shape).background(accent.copy(alpha = if (c.isDark) 0.18f else 0.12f))
            .border(0.75.dp, accent.copy(alpha = 0.28f), shape),
        contentAlignment = Alignment.Center,
    ) {
        if (vec != null) {
            Icon(vec, contentDescription = null, tint = accent, modifier = Modifier.size(size * 0.54f))
        } else {
            val ch = title.trim().firstOrNull()?.uppercaseChar()?.toString() ?: "?"
            Txt(ch, size = (size.value * 0.44f).sp, color = accent, weight = FontWeight.Bold, raw = true)
        }
    }
}
