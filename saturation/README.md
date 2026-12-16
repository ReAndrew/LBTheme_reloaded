# ReLoaded Saturation

Optional client-side companion for LiquidBounce 0.43.1 on Minecraft 26.3. The stock HUD event includes hunger but omits saturation. This mod sends the local saturation value to LiquidBounce's existing UI sessions when it changes and once per second for newly opened HUDs. It opens no additional ports.

## Install

Download `lb-reloaded-saturation.jar` from [GitHub Releases](https://github.com/ReAndrew/LBTheme_reloaded/releases). The theme ZIP works on its own and does not contain this JAR.

Place `lb-reloaded-saturation.jar` in the 26.3 profile's custom mods directory, enable it in LiquidLauncher and restart the game. Use **HUD Editor → Hotbar → Show Saturation** to toggle the gold outline. Its width represents saturation on the same 0–20 scale as hunger. No outline appears at zero or when the value is unavailable.

Remove the JAR and restart to uninstall. The theme's health colors and notification timers work independently of this mod.

## Build from source

Build with JDK 25 and unzip using `bash saturation/build.sh` from the theme root. The optional first argument is the LiquidLauncher data directory. The build uses the local 26.3 installation and Fabric Loader 0.19.5.
