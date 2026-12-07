package dev.kodorun.pocket.ui.theme

import android.content.ComponentName
import android.content.Context
import android.content.pm.PackageManager
import androidx.compose.ui.graphics.Color
import dev.kodorun.pocket.R

class AppIcon(val id: String, val label: String, val component: String, val bg: Color, val fgRes: Int)

/** KodoPocket launcher icon variants (each maps to an activity-alias in AndroidManifest.xml). */
object AppIcons {
    val all = listOf(
        AppIcon("pocket_obsidian", "Obsidian", "dev.kodorun.pocket.IconPocketObsidian", Color(0xFF0B0B0E), R.drawable.ic_fg_pocket_obsidian),
        AppIcon("pocket_paper", "Paper Light", "dev.kodorun.pocket.IconPocketPaper", Color(0xFFF5F4F2), R.drawable.ic_fg_pocket_paper),
        AppIcon("pocket_cobalt", "Sapphire", "dev.kodorun.pocket.IconPocketCobalt", Color(0xFF0A2463), R.drawable.ic_fg_pocket_cobalt),
        AppIcon("pocket_emerald", "Runtime Green", "dev.kodorun.pocket.IconPocketEmerald", Color(0xFF09231B), R.drawable.ic_fg_pocket_emerald),
        AppIcon("pocket_terminal", "Terminal", "dev.kodorun.pocket.IconPocketTerminal", Color(0xFF05070B), R.drawable.ic_fg_pocket_terminal),
    )

    const val DEFAULT = "pocket_obsidian"

    /** Enables the chosen alias and disables the rest without killing the running app. */
    fun apply(ctx: Context, id: String) {
        val targetId = if (all.any { it.id == id }) id else DEFAULT
        val pm = ctx.packageManager
        all.sortedByDescending { it.id == targetId }.forEach { icon ->
            val state = if (icon.id == targetId) PackageManager.COMPONENT_ENABLED_STATE_ENABLED else PackageManager.COMPONENT_ENABLED_STATE_DISABLED
            pm.setComponentEnabledSetting(ComponentName(ctx, icon.component), state, PackageManager.DONT_KILL_APP)
        }
    }
}
