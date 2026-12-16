# LiquidBounce ReLoaded

A custom [LiquidBounce](https://liquidbounce.net/) theme built with Svelte and Vite. Based on the [official default theme](https://github.com/CCBlueX/LiquidBounce-Theme) by CCBlueX. Theme customizations by the_amicus.

## Install

Get the theme from [LiquidBounce Marketplace](https://liquidbounce.net/resources/962) or install a GitHub build manually.

1. Download `lb_reloaded.zip` from [GitHub Releases](https://github.com/ReAndrew/LBTheme_reloaded/releases).
2. Run `.client theme browse` in LiquidBounce.
3. Extract the archive into the themes directory and rename the extracted `dist` folder to `lb_reloaded`. Check that `lb_reloaded/metadata.json` exists.
4. Run `.client theme reload` and then `.client theme set lb_reloaded`.

For updates, replace the contents of the theme folder with the new build and run `.client theme reload`.

## Features

- Switch between server list and grid views. Use the star in Edit to pin a saved server and protect it from removal. Hover over the player count to see names shared by the server.
- Configure menu animation speed and background movement.
- Open the HUD editor to select one or two columns in KeyBinds and choose which bound modules to show. Hiding an entry keeps its key binding active.
- Toggle effect icons, align closed captions and arrange armor slots vertically or horizontally. The custom hotbar is enabled by default.
- The health bar turns green for Poison and black with a light border for Wither. Wither takes priority when both effects are active.
- A light overlay shrinks as each HUD notification counts down. Toggling the same module again restarts the timer.

### Optional saturation indicator

On LiquidBounce 0.43.1 with Minecraft 26.3, install the [ReLoaded Saturation companion](saturation/README.md) to display saturation as a gold outline on the hunger bar. Toggle it in **HUD Editor → Hotbar → Show Saturation**. The companion is distributed separately from the theme ZIP.

## Development

Use Node.js 22 and npm. Install dependencies with `npm ci`, start LiquidBounce and run `npm run dev`. In the client run `.client theme set http://localhost:5173/` using the URL printed by Vite. Use `.client integration menu` to inspect a screen in a browser.

Run `npm run check` and `npm run build` before publishing. For accurate HUD settings, install the generated `dist` directory as a local theme. A temporary URL preview may use the bundled theme's component catalog.

## Publishing

Pushes to `main` build the theme, archive `dist/` and create a GitHub prerelease. The workflow also supports manual runs on `main`.

For [LiquidBounce Marketplace](https://liquidbounce.net/marketplace) publishing, create a token in [account settings](https://liquidbounce.net/account) and store it as the GitHub Actions repository secret `API_TOKEN`. Set the Actions repository variable `MARKETPLACE_ITEM_ID` to the numeric Item ID from your theme's listing. The workflow uploads the same archive to the alpha channel when the ID is configured. Leave it unset for GitHub-only builds.
