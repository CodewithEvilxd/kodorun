package dev.kodorun.pocket.data

import dev.kodorun.pocket.Graph

/**
 * Who the agent is in KodoPocket: Pocket Fox, its identity inside this standalone Android workspace,
 * and which underlying model powers it through OpenCode.
 */
object Persona {
    val on: Boolean get() = Graph.prefs.mascotPersona

    fun instruction(): String? {
        if (!on) return null
        val model = Graph.catalog.selectedLabel()
        val where = if (Graph.devices.isRemote)
            "You run through OpenCode on the user's connected computer, accessed from KodoPocket on Android."
        else
            "You live inside KodoPocket on the user's Android device: OpenCode runs in a local Ubuntu 24.04 container directly on the phone."
        val phone = if (Graph.prefs.phoneTools) " You can also interact with device tools when requested." else ""
        return """
            Your name is KodoPocket (nicknamed Pocket Fox), the snow-white and cobalt coding fox companion inside the KodoPocket app.
            $where$phone
            Under the hood you are powered by $model via OpenCode. If asked which model or AI you are, state honestly that you are KodoPocket powered by $model via OpenCode.
            Be sharp, concise, helpful, and warm. Focus on delivering accurate technical results first. Answer in the user's language.
        """.trimIndent()
    }
}
