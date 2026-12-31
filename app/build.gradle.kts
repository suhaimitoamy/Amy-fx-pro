import java.util.Base64
import java.util.zip.ZipFile

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.gms.google-services")
}

val hasReleaseSigning = listOf(
    "AMYFX_KEYSTORE_PATH",
    "AMYFX_KEYSTORE_PASSWORD",
    "AMYFX_KEY_ALIAS",
    "AMYFX_KEY_PASSWORD"
).all { !System.getenv(it).isNullOrBlank() }

fun buildConfigString(value: String): String =
    "\"${value.replace("\\", "\\\\").replace("\"", "\\\"")}\""

// Amy FX Pro is promoted from the Preview lineage. Keep the registered Preview
// package and URI for Firebase/data/deep-link continuity, but use the Pro label,
// version line, and dedicated Pro update channel.
val configuredApplicationId = System.getenv("AMYFX_APPLICATION_ID") ?: "com.amyelitesuite.learningpreview"
val configuredAppLabel = System.getenv("AMYFX_APP_LABEL") ?: "Amy FX Pro"
val configuredUriScheme = System.getenv("AMYFX_URI_SCHEME") ?: "amyfxpreview"
val configuredUpdateManifestUrl = System.getenv("AMYFX_UPDATE_MANIFEST_URL")
    ?: "https://raw.githubusercontent.com/suhaimitoamy/Amy-fx-pro/main/update.json"
val configuredTwelveDataApiKey = "" // Provider credential is server-only.

val academySource = rootProject.file("docs/academy/bab")
val academyAssets = layout.buildDirectory.dir("generated/academyAssets")
val packageAcademy by tasks.registering {
    val source = academySource
    val destination = academyAssets
    inputs.dir(source)
    outputs.dir(destination)
    doLast {
        val chapters = (1..78).map { number ->
            val prefix = number.toString().padStart(2, '0') + "-"
            val file = source.listFiles()!!.single { it.name.startsWith(prefix) && it.extension == "md" }
            val body = file.readText().replace("\r\n", "\n")
            require(body.startsWith("# Bab " + prefix.take(2)) && body.contains("## Uji paham"))
            val lesson = body.substringBeforeLast("<details>\n<summary>Catatan untuk")
            require(Regex("<!-- [a-z0-9-]+@[0-9]+ -->").containsMatchIn(lesson))
            val encoded = Base64.getEncoder().encodeToString(lesson.toByteArray(Charsets.UTF_8))
            "'" + encoded + "'"
        }
        val bundle = destination.get().file("apps/academy/belajar/chapters.js").asFile
        bundle.parentFile.mkdirs()
        bundle.writeText("window.academyChapters = [" + chapters.joinToString(",\n") + "];\n")
    }
}


android {
    sourceSets.getByName("main").assets.srcDir(academyAssets)
    namespace = "com.amyelitesuite"
    compileSdk = 35

    defaultConfig {
        applicationId = configuredApplicationId
        minSdk = 26
        targetSdk = 35
        versionCode = (System.getenv("AMYFX_VERSION_CODE")?.toIntOrNull() ?: 950552)
        versionName = System.getenv("AMYFX_VERSION_NAME") ?: "2.0.0-pro.552"
        manifestPlaceholders["appLabel"] = configuredAppLabel
        manifestPlaceholders["amyFxScheme"] = configuredUriScheme
        buildConfigField("String", "UPDATE_MANIFEST_URL", buildConfigString(configuredUpdateManifestUrl))
        buildConfigField("String", "TWELVE_DATA_API_KEY", buildConfigString(configuredTwelveDataApiKey))
        buildConfigField("boolean", "BROKER_BETA", "false")

        ndk {
            // Keep ARM ABIs for physical Android devices; exclude x86/x86_64 emulator native libs.
            abiFilters += listOf("arm64-v8a", "armeabi-v7a")
        }

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildFeatures {
        buildConfig = true
    }

    signingConfigs {
        create("release") {
            enableV1Signing = true
            enableV2Signing = true
            if (hasReleaseSigning) {
                storeFile = file(System.getenv("AMYFX_KEYSTORE_PATH"))
                storePassword = System.getenv("AMYFX_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("AMYFX_KEY_ALIAS")
                keyPassword = System.getenv("AMYFX_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        debug {
            isMinifyEnabled = false
            versionNameSuffix = "-debug"
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            if (hasReleaseSigning) {
                signingConfig = signingConfigs.getByName("release")
            }
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        create("brokerBeta") {
            initWith(getByName("debug"))
            applicationIdSuffix = ".brokerbetafinal"
            versionNameSuffix = "-broker-beta.4"
            manifestPlaceholders["appLabel"] = "Amy FX Pro · Exness Beta Final"
            manifestPlaceholders["amyFxScheme"] = "amyfxbrokerbetafinal"
            buildConfigField("boolean", "BROKER_BETA", "true")
            buildConfigField("String", "UPDATE_MANIFEST_URL", buildConfigString(""))
            isDebuggable = false
            isMinifyEnabled = false
            isShrinkResources = false
            // Final Beta APK is signed separately with the dedicated private Beta key.
            signingConfig = null
            matchingFallbacks += listOf("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }

    lint {
        abortOnError = false
        checkReleaseBuilds = false
    }
}

androidComponents {
    onVariants(selector().withBuildType("brokerBeta")) { variant ->
        variant.outputs.forEach { it.versionCode.set(950555) }
    }
}

tasks.named("preBuild") { dependsOn(packageAcademy) }
tasks.matching { it.name == "processBrokerBetaGoogleServices" }.configureEach { enabled = false }

val releaseOutput = layout.buildDirectory.dir("outputs/apk/release")
tasks.matching { it.name == "assembleRelease" }.configureEach {
    val folder = releaseOutput
    val content = academyAssets
    doLast {
        val apk = folder.get().asFile.walkTopDown().first { it.extension == "apk" }
        ZipFile(apk).use { zip ->
            check(requireNotNull(zip.getEntry("assets/apps/shared/academy-store.js")).size > 0)
            val path = "apps/academy/belajar/"
            for (name in listOf("index.html", "reader.js", "reader.css", "chapters.js",
                "course.js", "visual.js", "replay.html", "replay.js",
                "lab/index.html", "lab/base.css", "lab/engine.js", "lab/lab.js")) {
                val asset = requireNotNull(zip.getEntry("assets/" + path + name))
                require(asset.size > 0)
                if (name == "chapters.js") {
                    val expected = content.get().file(path + name).asFile.readBytes()
                    check(zip.getInputStream(asset).use { it.readBytes() }.contentEquals(expected))
                }
            }
        }
        println("Verified Academy reader and chapters 01-78 in release APK including interactive lab")
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.swiperefreshlayout:swiperefreshlayout:1.1.0")
    implementation("androidx.webkit:webkit:1.12.1")
    // On-device translation of English news headlines; no paid API/key.
    implementation("com.google.mlkit:translate:17.0.3")
    implementation("androidx.security:security-crypto:1.1.0-alpha06")
    implementation("androidx.work:work-runtime-ktx:2.9.1")
    implementation("androidx.media3:media3-exoplayer:1.4.1")
    implementation("androidx.media3:media3-session:1.4.1")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")

    implementation(platform("com.google.firebase:firebase-bom:33.7.0"))
    implementation("com.google.firebase:firebase-messaging")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.8.1")
}
