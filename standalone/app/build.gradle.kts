import java.io.FileInputStream
import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
}

android {
    namespace = "dev.kodorun.pocket"
    compileSdk = 37

    defaultConfig {
        applicationId = "dev.kodorun.pocket"
        minSdk = 26
        // 28 on purpose: proot runs binaries from the app data directory,
        // and with targetSdk >= 29 Android forbids exec from app_data_file (same as Termux).
        // KodoPocket is distributed directly as a signed APK from kodorun.vercel.app.
        targetSdk = 28
        versionCode = 2
        versionName = "1.1.0"
        // -Pabi=armeabi-v7a: a build for 32-bit phones without proot, it only connects to a computer
        ndk { abiFilters += (findProperty("abi") as String? ?: "arm64-v8a") }
    }

    // targetSdk 28: see above; not an error for a standalone direct APK
    lint { disable += "ExpiredTargetSdkVersion" }

    signingConfigs {
        create("release") {
            val propsFile = listOf(
                rootProject.file("keystore.properties"),
                rootProject.file("../app/android/keystore.properties"),
            ).firstOrNull { it.exists() }
            if (propsFile != null) {
                val props = Properties()
                props.load(FileInputStream(propsFile))
                val rawStore = props.getProperty("storeFile")
                val resolved = listOf(
                    file(rawStore),
                    rootProject.file(rawStore),
                    rootProject.file("../app/android/app/$rawStore"),
                ).firstOrNull { it.exists() }
                if (resolved != null) {
                    storeFile = resolved
                    storePassword = props.getProperty("storePassword")
                    keyAlias = props.getProperty("keyAlias")
                    keyPassword = props.getProperty("keyPassword")
                }
            }
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            val rel = signingConfigs.getByName("release")
            signingConfig = if (rel.storeFile != null) rel else signingConfigs.getByName("debug")
        }
    }

    buildFeatures { compose = true; buildConfig = true }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_21
        targetCompatibility = JavaVersion.VERSION_21
    }

    packaging {
        // proot and its libraries ship as lib*.so and must be extracted to disk,
        // otherwise they can't be run as executables.
        jniLibs.useLegacyPackaging = true
        jniLibs.keepDebugSymbols += "**/*.so"
        resources.excludes += listOf("/META-INF/{AL2.0,LGPL2.1}", "DebugProbesKt.bin")
    }

    testOptions { unitTests.isReturnDefaultValues = true }
}

dependencies {
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.ui)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    implementation(libs.compose.ui.tooling.preview)
    implementation(libs.androidx.activity.compose)
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.okhttp)
    implementation(libs.coil.compose)
    implementation(libs.coil.network)
    implementation(libs.coil.svg)
    implementation(libs.gms.code.scanner)
    implementation(libs.androidx.fragment)

    testImplementation(libs.junit)
}
