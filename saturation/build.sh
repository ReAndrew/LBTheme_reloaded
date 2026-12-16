#!/usr/bin/env bash
# Build against LiquidLauncher libraries. Requires JDK 25 and unzip.
set -eu
cd "$(dirname "$0")"
launcher=${1:-"$HOME/.local/share/liquidlauncher"}
mods="$launcher/gameDir/nextgen/mods"
version=fabric-loader-0.19.5-26.3
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
unzip -jq "$mods/Fabric API.jar" 'META-INF/jars/fabric-api-base-*.jar' 'META-INF/jars/fabric-lifecycle-events-v1-*.jar' -d "$work"
unzip -jq "$mods/Fabric Kotlin.jar" 'META-INF/jars/kotlin-stdlib-2*.jar' -d "$work"
unzip -jq "$mods/LiquidBounce.jar" 'META-INF/jars/ktor-websockets-jvm-*.jar' -d "$work"
cp="$launcher/versions/$version/$version.jar:$launcher/libraries/net/fabricmc/fabric-loader/0.19.5/fabric-loader-0.19.5.jar"
cp="$cp:$launcher/libraries/org/jspecify/jspecify/1.0.0/jspecify-1.0.0.jar"
cp="$cp:$launcher/libraries/it/unimi/dsi/fastutil/8.5.18/fastutil-8.5.18.jar"
javac --release 25 -proc:none -cp "$cp:$mods/LiquidBounce.jar:$work/*" -d "$work/classes" Saturation.java
jar --create --file lb-reloaded-saturation.jar fabric.mod.json -C "$work/classes" .
