package dev.kodorun.pocket.ui.screens

import dev.kodorun.pocket.ui.theme.screenBackdrop
import android.annotation.SuppressLint
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.slideInVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import dev.kodorun.pocket.Graph
import dev.kodorun.pocket.ui.Nav
import dev.kodorun.pocket.ui.Route
import dev.kodorun.pocket.ui.components.Ico
import dev.kodorun.pocket.ui.components.IconBtn
import dev.kodorun.pocket.ui.components.Heading
import dev.kodorun.pocket.ui.components.PixelWordmark
import dev.kodorun.pocket.ui.components.Spinner
import dev.kodorun.pocket.ui.components.Txt
import dev.kodorun.pocket.ui.components.tap
import dev.kodorun.pocket.ui.theme.Ic
import dev.kodorun.pocket.ui.theme.Oc
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch


/** Saves the OpenCode account key on the server: it works for both Zen and Go. */
suspend fun connectAccount(key: String, method: String) {
    Graph.api.setApiKey("opencode", key)
    runCatching { Graph.api.setApiKey("opencode-go", key) }
    runCatching { Graph.api.disposeAll() }
    Graph.prefs.signedIn = method
    Graph.prefs.loginSeen = true
    runCatching { Graph.catalog.refresh() }
}

/** Sign-in screen: quick access to OpenAI (ChatGPT Plus/Pro), Google Gemini & Antigravity, Claude, GitHub Copilot & OpenCode. */
@Composable
fun LoginScreen(nav: Nav) {
    val c = Oc.c
    var shown by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { shown = true }
    fun leave() { Graph.prefs.loginSeen = true; if (!nav.pop()) nav.root(Route.Home) }
    fun openAgent(agentId: String) {
        Graph.prefs.loginSeen = true
        AgentConnectHandoff.pendingAgentId = agentId
        nav.push(Route.Providers)
    }

    Column(Modifier.fillMaxSize().screenBackdrop("LoginScreen1").statusBarsPadding().navigationBarsPadding().padding(horizontal = 24.dp)) {
        Row(Modifier.fillMaxWidth().height(60.dp), verticalAlignment = Alignment.CenterVertically) { IconBtn(Ic.Close, { leave() }) }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
            PixelWordmark(Modifier.padding(horizontal = 12.dp))
            Spacer(Modifier.height(22.dp))
            Rise(shown, 1) { Heading("Connect your AI accounts", size = 26.sp, align = TextAlign.Center) }
            Spacer(Modifier.height(10.dp))
            Rise(shown, 2) {
                Txt(
                    "Sign in with ChatGPT Plus/Pro, Gemini Pro/Ultra, Antigravity, Claude, GitHub Copilot or API keys. Credentials stay private on this phone.",
                    size = 15.sp, color = c.textDim, align = TextAlign.Center, lineHeight = 22.sp,
                )
            }
        }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            dev.kodorun.pocket.data.AgentAccounts.flagship.take(4).forEachIndexed { i, agent ->
                Rise(shown, 3 + i) {
                    Row(
                        Modifier.fillMaxWidth().clip(Oc.round(18.dp))
                            .background(c.surface).border(1.dp, c.border, Oc.round(18.dp))
                            .tap { openAgent(agent.id) }.padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        dev.kodorun.pocket.ui.components.AgentBadge(agent.iconId, Color(agent.accentHex), agent.name, size = 36.dp)
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Txt(agent.name, size = 15.sp, weight = FontWeight.SemiBold)
                            Txt(agent.badge, size = 12.sp, color = c.textDim)
                        }
                        Ico(Ic.ChevronRight, tint = c.textDim, size = 18.dp)
                    }
                }
            }
            Rise(shown, 7) {
                Box(
                    Modifier.fillMaxWidth().height(50.dp).clip(Oc.pill).background(c.text).tap(onClick = { leave() }),
                    contentAlignment = Alignment.Center,
                ) { Txt("Continue with free built-in models", size = 15.sp, color = c.bg, weight = FontWeight.SemiBold) }
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = 6.dp, bottom = 10.dp), horizontalArrangement = Arrangement.Center) {
            Box(Modifier.clip(CircleShape).clickable { openAgent("github-copilot") }.padding(horizontal = 12.dp, vertical = 10.dp)) { Txt("GitHub Copilot", size = 14.sp, color = c.textDim) }
            Box(Modifier.clip(CircleShape).clickable { nav.push(Route.Providers) }.padding(horizontal = 12.dp, vertical = 10.dp)) { Txt("All 50+ providers", size = 14.sp, color = c.textDim) }
        }
    }
}

@Composable
private fun Rise(shown: Boolean, step: Int, content: @Composable () -> Unit) {
    AnimatedVisibility(
        shown,
        enter = fadeIn(tween(220, delayMillis = 50 * step)) + slideInVertically(tween(260, delayMillis = 50 * step)) { it / 5 },
    ) { content() }
}

private enum class Brand { GitHub, Google, Email, Key }

@Composable
private fun ProviderButton(text: String, note: String, brand: Brand, onClick: () -> Unit) {
    val c = Oc.c
    Row(
        Modifier.fillMaxWidth().clip(Oc.pill).border(1.dp, c.border, Oc.pill).background(c.surface)
            .tap(onClick = onClick).height(64.dp).padding(horizontal = 22.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(30.dp), contentAlignment = Alignment.Center) {
            when (brand) {
                Brand.GitHub -> Ico(Ic.GitHub, size = 28.dp)
                Brand.Google -> Box(Modifier.size(28.dp).clip(CircleShape).background(Color.White), contentAlignment = Alignment.Center) {
                    androidx.compose.material3.Text(
                        "G", fontSize = 19.sp, fontWeight = FontWeight.Bold,
                        style = androidx.compose.ui.text.TextStyle(brush = Brush.linearGradient(listOf(Color(0xFF4285F4), Color(0xFFEA4335), Color(0xFFFBBC05), Color(0xFF34A853)))),
                    )
                }
                Brand.Email -> Ico(Ic.Mail, size = 26.dp)
                Brand.Key -> Ico(Ic.Key, size = 26.dp)
            }
        }
        Spacer(Modifier.width(16.dp))
        Column(Modifier.weight(1f)) {
            Txt(text, size = 18.sp)
            Txt(note, size = 13.sp, color = c.textDim)
        }
    }
}
