package dev.kodorun.pocket.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import dev.kodorun.pocket.ui.theme.MarkFamily
import dev.kodorun.pocket.ui.theme.Oc

/**
 * Clean KodoPocket two-tone brand wordmark ("Kodo" ink + "Pocket" cobalt + emerald live dot).
 */
@Composable
fun Mark(word: String, size: TextUnit, modifier: Modifier = Modifier, ink: Color = Oc.c.text) {
    val c = Oc.c
    if (word.equals("KodoPocket", ignoreCase = true)) {
        Row(modifier, verticalAlignment = Alignment.CenterVertically) {
            Text("Kodo", color = ink, fontSize = size, fontFamily = MarkFamily, fontWeight = FontWeight.Bold, letterSpacing = (-0.025).em)
            Text("Pocket", color = c.accent, fontSize = size, fontFamily = MarkFamily, fontWeight = FontWeight.Bold, letterSpacing = (-0.025).em)
            Spacer(Modifier.width(5.dp))
            Box(Modifier.padding(top = 2.dp).size(6.dp).clip(CircleShape).background(c.ok))
        }
    } else {
        Text(word, modifier = modifier, color = ink, fontSize = size, fontFamily = MarkFamily, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.02).em)
    }
}

@Composable
fun CloudMark(size: TextUnit, modifier: Modifier = Modifier) = Mark("KodoPocket", size, modifier)

@Composable
fun KodoRunMark(size: TextUnit, modifier: Modifier = Modifier, ink: Color = Oc.c.text) = Mark("KodoRun", size, modifier, ink)
