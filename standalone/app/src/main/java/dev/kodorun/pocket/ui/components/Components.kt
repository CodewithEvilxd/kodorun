package dev.kodorun.pocket.ui.components

import dev.kodorun.pocket.ui.theme.kimiLike
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import dev.kodorun.pocket.ui.theme.Glisse
import dev.kodorun.pocket.ui.theme.glisseGlass
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.runtime.RuntimeState
import dev.kodorun.pocket.ui.theme.Ic
import dev.kodorun.pocket.ui.theme.Oc
import dev.kodorun.pocket.ui.theme.claudeTop
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf

@Composable
fun Txt(
    text: String,
    modifier: Modifier = Modifier,
    size: TextUnit = 16.sp,
    color: Color = Oc.c.text,
    weight: FontWeight? = null,
    family: FontFamily? = null,
    maxLines: Int = Int.MAX_VALUE,
    align: TextAlign? = null,
    lineHeight: TextUnit = TextUnit.Unspecified,
    /** User or agent text: shown as it is, never translated. */
    raw: Boolean = false,
) {
    Text(
        if (raw) text else dev.kodorun.pocket.data.I18n.t(text), modifier = modifier, color = color, fontSize = size, fontWeight = weight,
        fontFamily = family ?: Oc.body, maxLines = maxLines,
        overflow = if (maxLines == Int.MAX_VALUE) TextOverflow.Clip else TextOverflow.Ellipsis,
        textAlign = align, lineHeight = lineHeight,
    )
}

/** Serif heading. */
@Composable
fun Heading(text: String, modifier: Modifier = Modifier, size: TextUnit = 26.sp, color: Color = Oc.c.text, align: TextAlign? = null) =
    Txt(text, modifier, size, color, FontWeight.Normal, Oc.heading, align = align, lineHeight = size * 1.22f)

@Composable
fun Ico(v: ImageVector, modifier: Modifier = Modifier, tint: Color = Oc.c.text, size: Dp = 24.dp, contentDescription: String? = null) {
    androidx.compose.foundation.Image(
        imageVector = v, contentDescription = contentDescription, modifier = modifier.size(size),
        colorFilter = ColorFilter.tint(tint),
    )
}

@Composable
fun rememberHaptic(): () -> Unit {
    val h = LocalHapticFeedback.current
    return { if (Graph.prefs.haptics) h.performHapticFeedback(HapticFeedbackType.LongPress) }
}

@Composable
fun IconBtn(
    icon: ImageVector,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    tint: Color = Oc.c.text,
    size: Dp = 44.dp,
    iconSize: Dp = 22.dp,
    bg: Color? = null,
    contentDescription: String? = dev.kodorun.pocket.ui.theme.iconLabel(icon),
) {
    val inTop = LocalInTopBar.current && !Oc.terminal
    val baseMod = modifier.minimumInteractiveComponentSize().size(size)
    val styled = when {
        bg != null -> baseMod.clip(Oc.pill).background(bg)
        inTop -> baseMod.glisseGlass(CircleShape, shadowElevation = 4.dp)
        else -> baseMod.clip(Oc.pill)
    }
    Box(
        styled.tap(onClick = onClick)
            .semantics { role = androidx.compose.ui.semantics.Role.Button; if (contentDescription != null) this.contentDescription = contentDescription },
        contentAlignment = Alignment.Center,
    ) { TopBarIcon(icon, if (inTop && tint == Oc.c.textDim) Oc.c.text else tint, iconSize) }
}

/** Menu, back and close in the bar turn in when a screen opens, instead of just swapping. */
@Composable
internal fun TopBarIcon(icon: ImageVector, tint: Color, size: Dp) {
    val turning = LocalInTopBar.current && icon.name in setOf("menu", "back", "close")
    if (!turning || !dev.kodorun.pocket.ui.theme.rememberMotionEnabled()) return Ico(icon, tint = tint, size = size)
    val a = remember(icon) { androidx.compose.animation.core.Animatable(0f) }
    LaunchedEffect(icon) { a.animateTo(1f, tween(200, easing = androidx.compose.animation.core.FastOutSlowInEasing)) }
    Ico(icon, Modifier.graphicsLayer { rotationZ = (1f - a.value) * (if (icon.name == "menu") 90f else -90f); alpha = 0.3f + 0.7f * a.value }, tint = tint, size = size)
}

/** Height reserved at screen bottoms when the floating KodoRun dock is visible. */
val LocalBottomDockHeight = compositionLocalOf { 0.dp }

/**
 * KodoRun-style twin floating Liquid Glass top navigation bar:
 * - Left Identity Capsule: concentric sidebar orb (with live task indicator dot) + title / optional trigger.
 * - Right Action Capsule: optional Live Runtime indicator dot + hairline separator + compact controls.
 */
@Composable
fun KodoRootHeader(
    title: String,
    onMenu: () -> Unit,
    modifier: Modifier = Modifier,
    onTitleClick: (() -> Unit)? = null,
    leadingBadge: (@Composable () -> Unit)? = null,
    showTitleChevron: Boolean = false,
    showRuntimeStatus: Boolean = true,
    onRuntimeClick: (() -> Unit)? = null,
    rightActions: (@Composable RowScope.() -> Unit)? = null,
) {
    val c = Oc.c
    val g = Glisse.t
    val busy = Graph.chats.statuses.collectAsState().value.values.any { it != "idle" }
    val done = Graph.chats.doneUnseen.collectAsState().value.isNotEmpty()
    val rt by Graph.runtime.state.collectAsState()
    val (rtLabel, rtColor, rtActive) = when (rt) {
        is RuntimeState.Running -> Triple("Live", g.iosGreen, true)
        is RuntimeState.Starting -> Triple("Boot", c.warn, true)
        is RuntimeState.Crashed -> Triple("Err", g.iosRed, false)
        else -> Triple("Off", c.textDim, false)
    }
    val pillShape = if (Oc.terminal) RoundedCornerShape(0.dp) else RoundedCornerShape(22.dp)

    Row(
        modifier
            .fillMaxWidth()
            .statusBarsPadding()
            .padding(horizontal = 14.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        // Left Identity Glass Pill
        Row(
            Modifier
                .weight(1f, fill = false)
                .widthIn(max = 230.dp)
                .height(44.dp)
                .glisseGlass(shape = pillShape, shadowElevation = 6.dp)
                .then(if (onTitleClick == null) Modifier.tap(scale = 0.96f, onClick = onMenu) else Modifier)
                .padding(start = 7.dp, end = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                Modifier
                    .size(30.dp)
                    .then(if (onTitleClick != null) Modifier.tap(scale = 0.92f, onClick = onMenu) else Modifier),
                contentAlignment = Alignment.Center,
            ) {
                Box(
                    Modifier
                        .size(30.dp)
                        .clip(CircleShape)
                        .background(if (g.isDark) Color.White.copy(alpha = 0.08f) else Color.Black.copy(alpha = 0.05f))
                        .border(0.6.dp, g.outerEdge, CircleShape),
                    contentAlignment = Alignment.Center,
                ) {
                    Ico(Ic.Menu, tint = c.text, size = 15.dp, contentDescription = "Menu")
                }
                if (busy || done) {
                    WorkDot(
                        working = !done,
                        size = 8.dp,
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .offset(x = 1.dp, y = (-1).dp)
                            .border(1.5.dp, c.surface, CircleShape),
                    )
                }
            }
            Row(
                Modifier
                    .then(if (onTitleClick != null) Modifier.clip(Oc.round(14.dp)).tap(scale = 0.97f, onClick = onTitleClick).padding(vertical = 4.dp) else Modifier)
                    .padding(start = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (leadingBadge != null) {
                    leadingBadge()
                    Spacer(Modifier.width(7.dp))
                }
                Txt(
                    title,
                    Modifier.weight(1f, fill = false),
                    size = 15.sp,
                    weight = FontWeight.SemiBold,
                    color = c.text,
                    maxLines = 1,
                    raw = true,
                )
                if (showTitleChevron) {
                    Spacer(Modifier.width(4.dp))
                    Ico(Ic.ChevronDown, tint = c.textDim, size = 13.dp)
                }
            }
        }

        Spacer(Modifier.width(10.dp))

        // Right Grouped Status + Action Glass Pill
        if (showRuntimeStatus || rightActions != null) {
            Row(
                Modifier
                    .height(44.dp)
                    .glisseGlass(shape = pillShape, shadowElevation = 6.dp)
                    .padding(horizontal = if (rightActions != null) 10.dp else 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(7.dp),
            ) {
                if (showRuntimeStatus) {
                    Row(
                        Modifier
                            .clip(CircleShape)
                            .then(if (onRuntimeClick != null) Modifier.tap(scale = 0.95f, onClick = onRuntimeClick) else Modifier)
                            .padding(horizontal = 2.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Box(Modifier.size(11.dp), contentAlignment = Alignment.Center) {
                            if (rtActive) {
                                Box(Modifier.size(11.dp).clip(CircleShape).background(rtColor.copy(alpha = 0.24f)))
                            }
                            Box(Modifier.size(6.5.dp).clip(CircleShape).background(rtColor))
                        }
                        Txt(
                            rtLabel,
                            size = 12.5.sp,
                            weight = FontWeight.SemiBold,
                            color = if (rtActive) rtColor else c.textDim,
                            maxLines = 1,
                            raw = true,
                        )
                    }
                }
                if (showRuntimeStatus && rightActions != null) {
                    Box(Modifier.width(0.75.dp).height(18.dp).background(g.separator))
                }
                if (rightActions != null) {
                    androidx.compose.runtime.CompositionLocalProvider(LocalInTopBar provides false) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                            content = rightActions,
                        )
                    }
                }
            }
        }
    }
}

/** Compact icon action button meant to sit flat inside [KodoRootHeader]'s grouped right glass pill. */
@Composable
fun KodoHeaderIconBtn(
    icon: ImageVector,
    onClick: () -> Unit,
    tint: Color = Oc.c.text,
    contentDescription: String? = dev.kodorun.pocket.ui.theme.iconLabel(icon),
) {
    Box(
        Modifier
            .size(32.dp)
            .clip(CircleShape)
            .tap(scale = 0.92f, onClick = onClick)
            .semantics {
                role = androidx.compose.ui.semantics.Role.Button
                if (contentDescription != null) this.contentDescription = contentDescription
            },
        contentAlignment = Alignment.Center,
    ) {
        Ico(icon, tint = tint, size = 18.dp, contentDescription = contentDescription)
    }
}

@Composable
fun TopBar(
    title: String? = null,
    left: @Composable (() -> Unit)? = null,
    right: @Composable RowScope.() -> Unit = {},
    serif: Boolean = false,
) {
    val g = Glisse.t
    Box(Modifier.fillMaxWidth().statusBarsPadding().height(60.dp).padding(horizontal = 14.dp)) {
        Box(Modifier.align(Alignment.CenterStart)) {
            androidx.compose.runtime.CompositionLocalProvider(LocalInTopBar provides true) { left?.invoke() }
        }
        if (title != null) {
            Txt(
                title,
                Modifier.align(Alignment.Center).padding(horizontal = 56.dp),
                size = 17.sp,
                weight = FontWeight.SemiBold,
                maxLines = 1,
            )
        }
        androidx.compose.runtime.CompositionLocalProvider(LocalInTopBar provides true) {
            Row(
                Modifier.align(Alignment.CenterEnd),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(if (Oc.look.id.kimiLike || !g.isDark) 8.dp else 6.dp),
                content = right,
            )
        }
    }
}

/**
 * Alternative Claude, as in the new app: round buttons on a near-black strip, the screen's name large on
 * the left under them, and the page starting below as a sheet with rounded top corners and a thin edge.
 */
@Composable
private fun ClaudeTopBar(title: String?, left: @Composable (() -> Unit)?, right: @Composable RowScope.() -> Unit) {
    val c = Oc.c
    val top = c.claudeTop
    Column(Modifier.fillMaxWidth().background(top).statusBarsPadding()) {
        Row(Modifier.fillMaxWidth().height(64.dp).padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            androidx.compose.runtime.CompositionLocalProvider(LocalInTopBar provides true) {
                left?.invoke()
                Spacer(Modifier.weight(1f))
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp), content = right)
            }
        }
        if (title != null) Txt(title, Modifier.padding(start = 16.dp, end = 16.dp, bottom = 14.dp), size = 30.sp, weight = FontWeight.SemiBold, maxLines = 1)
        // the sheet's rounded top: drawn here so every screen under this bar gets it; only its top edge shows
        Box(Modifier.fillMaxWidth().height(16.dp).clipToBounds().drawBehind {
            val r = androidx.compose.ui.geometry.CornerRadius(24.dp.toPx())
            val sheet = androidx.compose.ui.geometry.Size(size.width, size.height * 4)
            drawRoundRect(c.bg, size = sheet, cornerRadius = r)
            drawRoundRect(c.border, size = sheet, cornerRadius = r, style = androidx.compose.ui.graphics.drawscope.Stroke(1.dp.toPx()))
        })
    }
}

/** Alternative Claude's header buttons: filled #2f2f2f circles. */
@Composable
internal fun ClaudeCircleBtn(icon: ImageVector, onClick: () -> Unit, tint: Color, contentDescription: String?) {
    Box(
        Modifier.size(44.dp).clip(CircleShape).background(Oc.c.surfaceHigh).tap(onClick = onClick)
            .semantics { role = androidx.compose.ui.semantics.Role.Button; if (contentDescription != null) this.contentDescription = contentDescription },
        contentAlignment = Alignment.Center,
    ) { TopBarIcon(icon, tint, 22.dp) }
}

@Composable
fun Pill(text: String, onClick: () -> Unit, modifier: Modifier = Modifier, filled: Boolean = true, icon: ImageVector? = null, enabled: Boolean = true) {
    val c = Oc.c
    val g = Glisse.t
    val shape = Oc.pill
    val fillCol = if (Oc.terminal) c.text else g.iosBlue
    val fg = if (filled) Color.White else c.text
    val bgMod = if (filled) {
        modifier.clip(shape).background(fillCol)
            .border(0.8.dp, Color.White.copy(alpha = if (g.isDark) 0.22f else 0.38f), shape)
    } else {
        modifier.glisseGlass(shape, shadowElevation = 4.dp)
    }
    Row(
        bgMod.tap(enabled = enabled, onClick = onClick)
            .height(48.dp).padding(horizontal = 24.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center,
    ) {
        if (icon != null) { Ico(icon, tint = fg, size = 20.dp); Spacer(Modifier.width(10.dp)) }
        Txt(text, size = 16.sp, color = fg.copy(alpha = if (enabled) 1f else 0.5f), weight = FontWeight.SemiBold)
    }
}

@Composable
fun SmallButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier, filled: Boolean = false, danger: Boolean = false) {
    val c = Oc.c
    val g = Glisse.t
    val shape = Oc.pill
    val fg = if (filled || danger) Color.White else c.text
    val bgMod = when {
        danger && filled -> modifier.clip(shape).background(g.iosRed).border(0.8.dp, Color.White.copy(alpha = 0.25f), shape)
        danger -> modifier.glisseGlass(shape, shadowElevation = 2.dp, tint = g.iosRed.copy(alpha = 0.85f))
        filled -> modifier.clip(shape).background(g.iosBlue).border(0.8.dp, Color.White.copy(alpha = 0.28f), shape)
        else -> modifier.glisseGlass(shape, shadowElevation = 2.dp)
    }
    Box(
        bgMod.tap(onClick = onClick).padding(horizontal = 16.dp, vertical = 9.dp),
        contentAlignment = Alignment.Center,
    ) { Txt(text, size = 14.sp, color = fg, weight = FontWeight.Medium) }
}

@Composable
fun OcSwitch(checked: Boolean, onChange: (Boolean) -> Unit) {
    val c = Oc.c
    val g = Glisse.t
    val toggle = Modifier.toggleable(checked, role = androidx.compose.ui.semantics.Role.Switch, onValueChange = onChange)
    if (Oc.terminal) {
        val track by animateColorAsState(if (checked) c.link else c.surfaceHigh, tween(140), label = "track")
        val x by animateDpAsState(if (checked) 22.dp else 2.dp, tween(140), label = "thumb")
        Box(Modifier.minimumInteractiveComponentSize().width(52.dp).height(30.dp).clip(Oc.pill).background(track).then(toggle)) {
            Box(Modifier.offset(x, 2.dp).size(26.dp).clip(Oc.pill).background(Color.White))
        }
        return
    }
    val trackColor by animateColorAsState(if (checked) g.iosGreen else c.textDim.copy(alpha = if (g.isDark) 0.28f else 0.22f), tween(180), label = "lgTrack")
    val thumbX by animateDpAsState(
        targetValue = if (checked) 23.dp else 3.dp,
        animationSpec = spring(dampingRatio = 0.72f, stiffness = 460f),
        label = "lgThumbX",
    )
    Box(
        Modifier.minimumInteractiveComponentSize().width(56.dp).height(28.dp).clip(CircleShape)
            .background(trackColor)
            .border(0.6.dp, if (checked) g.iosGreen.copy(alpha = 0.35f) else g.outerEdge, CircleShape)
            .then(toggle),
    ) {
        Box(
            Modifier.offset(thumbX, 3.dp).width(30.dp).height(22.dp)
                .shadow(4.dp, CircleShape, ambientColor = g.shadowAmbient, spotColor = g.shadowSpot)
                .clip(CircleShape)
                .background(Color.White)
                .border(0.6.dp, Color.White.copy(alpha = 0.65f), CircleShape),
        )
    }
}

@Composable
fun SectionLabel(text: String, modifier: Modifier = Modifier) {
    val c = Oc.c
    Txt(text, modifier.padding(start = 24.dp, top = 24.dp, bottom = 8.dp), size = 13.5.sp, color = c.textDim, weight = FontWeight.SemiBold)
}

/** Apple iOS inset grouped frosted Liquid Glass card with hairline inset separators. */
@Composable
fun SettingsGroup(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    val g = Glisse.t
    val shape = Oc.round(24.dp)
    Column(
        modifier.padding(horizontal = 16.dp).fillMaxWidth()
            .glisseGlass(shape = shape, shadowElevation = 6.dp)
            .background(g.separator.copy(alpha = if (Oc.terminal) 0.2f else 0.08f)),
        verticalArrangement = Arrangement.spacedBy(0.75.dp),
        content = content,
    )
}

@Composable
fun SettingsRow(
    title: String,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    icon: ImageVector? = null,
    onClick: (() -> Unit)? = null,
    chevron: Boolean = false,
    titleColor: Color = Oc.c.text,
    circleIcon: Boolean = false,
    trailing: @Composable (() -> Unit)? = null,
    leading: @Composable (() -> Unit)? = null,
) {
    val c = Oc.c
    val g = Glisse.t
    Row(
        modifier.fillMaxWidth().background(c.surface.copy(alpha = if (Oc.terminal) 1f else 0.62f))
            .then(if (onClick != null) Modifier.tap(scale = 0.985f, onClick = onClick) else Modifier)
            .semantics(mergeDescendants = true) {}
            .heightIn(min = 60.dp)
            .padding(horizontal = 16.dp, vertical = 11.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (leading != null) { leading(); Spacer(Modifier.width(14.dp)) }
        else if (icon != null) {
            val iconShape = if (Oc.terminal) Oc.pill else if (circleIcon) CircleShape else RoundedCornerShape(9.dp)
            val iconTint = if (titleColor != c.text) titleColor else c.link
            Box(
                Modifier.size(34.dp).clip(iconShape)
                    .background(iconTint.copy(alpha = if (g.isDark) 0.16f else 0.12f))
                    .border(0.6.dp, iconTint.copy(alpha = 0.22f), iconShape),
                contentAlignment = Alignment.Center,
            ) { Ico(icon, tint = iconTint, size = 19.dp) }
            Spacer(Modifier.width(14.dp))
        }
        Column(Modifier.weight(1f)) {
            Txt(title, size = 16.5.sp, color = titleColor, weight = FontWeight.Medium)
            if (subtitle != null) Txt(subtitle, size = 13.5.sp, color = c.textDim, modifier = Modifier.padding(top = 2.dp))
        }
        if (trailing != null) { Spacer(Modifier.width(12.dp)); trailing() }
        if (chevron || (onClick != null && trailing == null)) Ico(Ic.ChevronRight, tint = c.textDim.copy(alpha = 0.7f), size = 18.dp)
    }
}

@Composable
fun Card(modifier: Modifier = Modifier, shape: Shape = Oc.round(24.dp), content: @Composable ColumnScope.() -> Unit) {
    Column(modifier.glisseGlass(shape = shape, shadowElevation = 6.dp), content = content)
}

@Composable
fun Logo(size: Dp = 56.dp, color: Color = Oc.c.accent) {
    Canvas(Modifier.size(size)) {
        val s = this.size.minDimension
        val w = s * 0.095f
        val st = Stroke(width = w, cap = StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round)
        val p = androidx.compose.ui.graphics.Path().apply {
            moveTo(s * .22f, s * .22f); lineTo(s * .58f, s * .5f); lineTo(s * .22f, s * .78f)
        }
        drawPath(p, color, style = st)
        drawLine(color, Offset(s * .62f, s * .8f), Offset(s * .84f, s * .8f), strokeWidth = w, cap = StrokeCap.Round)
    }
}

@Composable
fun Spinner(size: Dp = 22.dp, color: Color = Oc.c.accent, stroke: Dp = 2.5.dp) {
    // the angle is read only while drawing: turning it recomposes nothing; with motion off it stands still
    val a = if (dev.kodorun.pocket.ui.theme.rememberMotionEnabled()) rememberInfiniteTransition(label = "spin")
        .animateFloat(0f, 360f, infiniteRepeatable(tween(900, easing = LinearEasing)), label = "a") else null
    Canvas(Modifier.size(size).graphicsLayer { rotationZ = a?.value ?: 0f }) {
        val w = stroke.toPx()
        drawArc(color, 0f, 270f, false, topLeft = Offset(w / 2, w / 2), size = Size(this.size.width - w, this.size.height - w), style = Stroke(w, cap = StrokeCap.Round))
    }
}

/** Work indicator: ">" and a blinking cursor, like in a terminal. */
@Composable
fun PulsingLogo(size: Dp = 22.dp, color: Color = Oc.c.accent) {
    val blinkS = if (dev.kodorun.pocket.ui.theme.rememberMotionEnabled()) rememberInfiniteTransition(label = "cursor")
        .animateFloat(0.1f, 1f, infiniteRepeatable(tween(520), RepeatMode.Reverse), label = "blink") else null
    Canvas(Modifier.size(size)) {
        val blink = blinkS?.value ?: 1f
        val s = this.size.minDimension
        val w = s * 0.095f
        val p = androidx.compose.ui.graphics.Path().apply { moveTo(s * .22f, s * .22f); lineTo(s * .58f, s * .5f); lineTo(s * .22f, s * .78f) }
        drawPath(p, color, style = Stroke(w, cap = StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round))
        drawLine(color.copy(alpha = blink), Offset(s * .62f, s * .8f), Offset(s * .84f, s * .8f), strokeWidth = w, cap = StrokeCap.Round)
    }
}

@Composable
fun UsageBar(fraction: Float, modifier: Modifier = Modifier, warn: Boolean = false) {
    val c = Oc.c
    val animated by androidx.compose.animation.core.animateFloatAsState(fraction, tween(380), label = "bar")
    val fill = if (warn) c.warn else c.progressFill
    Box(modifier.fillMaxWidth().height(14.dp).clip(CircleShape).background(c.progressTrack)) {
        Box(Modifier.fillMaxWidth(animated.coerceIn(0f, 1f).coerceAtLeast(0.04f)).height(14.dp).clip(CircleShape).background(fill))
    }
}

@Composable
fun Chip(text: String, modifier: Modifier = Modifier, color: Color = Oc.c.textDim, bg: Color = Oc.c.surfaceHigh) {
    Box(modifier.clip(Oc.pill).background(bg).padding(horizontal = 12.dp, vertical = 5.dp)) {
        Txt(text, size = 13.sp, color = color, weight = FontWeight.Medium, maxLines = 1, raw = true)
    }
}

@Composable
fun OcTextField(
    value: String,
    onChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String = "",
    singleLine: Boolean = true,
    minLines: Int = 1,
    password: Boolean = false,
    mono: Boolean = false,
    keyboardType: KeyboardType = KeyboardType.Text,
) {
    val c = Oc.c
    Box(modifier.fillMaxWidth().glisseGlass(Oc.round(20.dp), field = true, shadowElevation = 3.dp).padding(horizontal = 20.dp, vertical = 15.dp)) {
        if (value.isEmpty()) Txt(placeholder, size = 17.sp, color = c.textDim)
        BasicTextField(
            value = value, onValueChange = onChange, singleLine = singleLine, minLines = minLines,
            textStyle = TextStyle(color = c.text, fontSize = 17.sp, fontFamily = if (mono) FontFamily.Monospace else Oc.body),
            cursorBrush = SolidColor(c.text),
            visualTransformation = if (password) PasswordVisualTransformation() else VisualTransformation.None,
            keyboardOptions = KeyboardOptions(keyboardType = if (password) KeyboardType.Password else keyboardType),
            modifier = Modifier.fillMaxWidth(),
        )
    }
}

@Composable
fun OcSheet(
    onDismiss: () -> Unit,
    title: String? = null,
    onBack: (() -> Unit)? = null,
    skipHalf: Boolean = true,
    content: @Composable ColumnScope.() -> Unit,
) = MagnetSheet(onDismiss = onDismiss, title = title, onBack = onBack, half = !skipHalf, corner = 36.dp, content = content)

@Composable
fun OcDialog(
    title: String,
    onDismiss: () -> Unit,
    confirmText: String = "OK",
    onConfirm: (() -> Unit)? = null,
    dismissText: String = "Cancel",
    danger: Boolean = false,
    content: @Composable () -> Unit,
) {
    val c = Oc.c
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = c.surface,
        shape = Oc.round(28.dp),
        title = { Txt(title, size = 20.sp, weight = FontWeight.Medium) },
        text = content,
        confirmButton = {
            if (onConfirm != null) Box(Modifier.clip(Oc.pill).clickable(onClick = onConfirm).padding(horizontal = 14.dp, vertical = 10.dp)) {
                Txt(confirmText, size = 16.sp, color = if (danger) c.danger else c.link, weight = FontWeight.Medium)
            }
        },
        dismissButton = {
            Box(Modifier.clip(Oc.pill).clickable(onClick = onDismiss).padding(horizontal = 14.dp, vertical = 10.dp)) {
                Txt(if (onConfirm == null) "OK" else dismissText, size = 16.sp, color = c.textDim)
            }
        },
    )
}

/** Picker row in dialogs/sheets: blue highlight and a check on the selected one. */
@Composable
fun ChoiceRow(label: String, selected: Boolean, onClick: () -> Unit, icon: ImageVector? = null, subtitle: String? = null, badge: String? = null) {
    val c = Oc.c
    val col = if (selected) c.link else c.text
    Row(
        Modifier.fillMaxWidth().tap(scale = 1f, onClick = onClick).padding(horizontal = 24.dp, vertical = 15.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (icon != null) { Ico(icon, tint = col, size = 26.dp); Spacer(Modifier.width(20.dp)) }
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Txt(label, size = 19.sp, color = col)
                if (badge != null) { Spacer(Modifier.width(10.dp)); Chip(badge) }
            }
            if (subtitle != null) Txt(subtitle, size = 14.sp, color = c.textDim, modifier = Modifier.padding(top = 2.dp))
        }
        if (selected) Ico(Ic.Check, tint = c.link, size = 24.dp)
    }
}

@Composable
fun Segmented(options: List<Pair<String, String>>, selected: String, onSelect: (String) -> Unit, modifier: Modifier = Modifier) {
    val c = Oc.c
    val g = Glisse.t
    val count = options.size.coerceAtLeast(1)
    val selectedIndex = options.indexOfFirst { it.first == selected }.coerceAtLeast(0)
    BoxWithConstraints(
        modifier.clip(Oc.pill).background(g.segmentTrack).border(0.6.dp, g.outerEdge, Oc.pill).padding(3.dp),
    ) {
        val segW = maxWidth / count
        val lensX by animateDpAsState(
            targetValue = segW * selectedIndex,
            animationSpec = spring(dampingRatio = 0.80f, stiffness = 460f),
            label = "lgSeg",
        )
        Box(
            Modifier.offset(x = lensX).width(segW).height(34.dp)
                .shadow(4.dp, Oc.pill, ambientColor = g.shadowAmbient, spotColor = g.shadowSpot)
                .clip(Oc.pill)
                .background(g.segmentThumb)
                .border(0.75.dp, g.rimTop, Oc.pill),
        )
        Row(Modifier.fillMaxWidth()) {
            options.forEach { (key, label) ->
                val sel = key == selected
                Box(
                    Modifier.weight(1f).height(34.dp).clip(Oc.pill).clickable { onSelect(key) },
                    contentAlignment = Alignment.Center,
                ) { Txt(label, size = 14.sp, color = if (sel) c.text else c.textDim, weight = if (sel) FontWeight.SemiBold else FontWeight.Medium) }
            }
        }
    }
}

/**
 * Loading placeholder: rounded plates in the surface color with a soft light passing over them.
 * [lines] plates of falling width; with motion off the shimmer stands still.
 */
@Composable
fun Skeleton(modifier: Modifier = Modifier, lines: Int = 3, height: Dp = 16.dp) {
    val c = Oc.c
    val shimmer = if (dev.kodorun.pocket.ui.theme.rememberMotionEnabled()) rememberInfiniteTransition(label = "skeleton")
        .animateFloat(-1f, 2f, infiniteRepeatable(tween(1300, easing = LinearEasing)), label = "shine") else null
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        repeat(lines) { i ->
            Box(
                Modifier.fillMaxWidth(if (i == lines - 1 && lines > 1) 0.6f else 1f - i * 0.08f).height(height).clip(Oc.round(height / 2))
                    .background(c.surface)
                    .drawWithContent {
                        drawContent()
                        val p = shimmer?.value ?: return@drawWithContent
                        val w = size.width
                        drawRect(androidx.compose.ui.graphics.Brush.horizontalGradient(
                            listOf(Color.Transparent, c.surfaceHigh.copy(alpha = 0.9f), Color.Transparent),
                            startX = w * p - w * 0.4f, endX = w * p + w * 0.4f,
                        ))
                    },
            )
        }
    }
}

/** A provider's mark without downloading logos: its first letter on a quiet color picked by its id. */
@Composable
fun Monogram(id: String, name: String, size: Dp = 36.dp) {
    val c = Oc.c
    // a known provider shows its own mark, in the text color on a quiet circle
    ProviderIcons.of(id)?.let { mark ->
        Box(Modifier.size(size).clip(CircleShape).background(c.text.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) {
            androidx.compose.foundation.Image(mark, name, Modifier.size(size * 0.56f), colorFilter = androidx.compose.ui.graphics.ColorFilter.tint(c.text))
        }
        return
    }
    val inks = listOf(c.accent, c.link, c.ok, c.warn, c.danger, c.textDim)
    val ink = inks[(id.hashCode() and 0x7fffffff) % inks.size]
    Box(Modifier.size(size).clip(CircleShape).background(ink.copy(alpha = if (c.isDark) 0.22f else 0.16f)), contentAlignment = Alignment.Center) {
        Txt(name.trim().take(1).uppercase().ifBlank { "?" }, size = (size.value * 0.44f).sp, color = ink, weight = FontWeight.SemiBold)
    }
}

@Composable
fun EmptyState(icon: ImageVector, title: String, text: String, modifier: Modifier = Modifier) {
    Column(modifier.fillMaxWidth().padding(32.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        if (Oc.look.id == "signature" || Oc.look.id == "blueprint") MiniCloudIcon(72.dp) else Ico(icon, tint = Oc.c.textDim, size = 72.dp)
        Spacer(Modifier.height(24.dp))
        Txt(title, size = 22.sp, color = Oc.c.textDim, align = TextAlign.Center)
        Spacer(Modifier.height(8.dp))
        Txt(text, size = 17.sp, color = Oc.c.textDim.copy(alpha = .85f), align = TextAlign.Center)
    }
}

/**
 * A scroll position that outlives the screen: going into a sub-screen and back (the screen leaves the
 * composition) brings you to the same place, not to the top. Kept for the app's lifetime, per [key].
 */
private val keptScroll = HashMap<String, androidx.compose.foundation.ScrollState>()

@Composable
fun rememberKeptScroll(key: String): androidx.compose.foundation.ScrollState = keptScroll.getOrPut(key) { androidx.compose.foundation.ScrollState(0) }
