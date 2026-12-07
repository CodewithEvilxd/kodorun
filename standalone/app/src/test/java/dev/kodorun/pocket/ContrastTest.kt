package dev.kodorun.pocket

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import dev.kodorun.pocket.ui.theme.Looks
import dev.kodorun.pocket.ui.theme.OcColors
import org.junit.Assert.assertTrue
import org.junit.Test

/** Secondary text in KodoPocket stays readable (WCAG AA, 4.5:1) on every background it sits on, in both themes. */
class ContrastTest {
    private fun ratio(a: Color, b: Color): Double {
        val (hi, lo) = listOf(a.luminance().toDouble(), b.luminance().toDouble()).sortedDescending()
        return (hi + 0.05) / (lo + 0.05)
    }

    private fun check(name: String, c: OcColors) {
        listOf("bg" to c.bg, "surface" to c.surface, "surfaceHigh" to c.surfaceHigh, "userBubble" to c.userBubble).forEach { (where, bg) ->
            val dim = ratio(c.textDim, bg)
            assertTrue("$name textDim on $where is %.2f:1".format(dim), dim >= 4.5)
            val main = ratio(c.text, bg)
            assertTrue("$name text on $where is %.2f:1".format(main), main >= 4.5)
            assertTrue("$name textDim is brighter than text on $where", dim <= main)
        }
    }

    @Test fun signatureDark() = check("signature dark", Looks.signature.dark)
    @Test fun signatureLight() = check("signature light", Looks.signature.light)
    @Test fun blueprintDark() = check("blueprint dark", Looks.blueprint.dark)
    @Test fun blueprintLight() = check("blueprint light", Looks.blueprint.light)
    @Test fun terminalDark() = check("terminal dark", Looks.terminal.dark)
    @Test fun terminalLight() = check("terminal light", Looks.terminal.light)
}
