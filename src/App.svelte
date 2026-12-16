<script lang="ts">
    import Router, {location} from "svelte-spa-router";
    import Hud from "./routes/hud/Hud.svelte";
    import {confirmVirtualScreen, getClientTheme, getVirtualScreen} from "./integration/rest";
    import {cleanupListeners, listenAlways} from "./integration/ws";
    import {onMount} from "svelte";
    import {insertPersistentData} from "./integration/persistent_storage";
    import {isStatic} from "./integration/host";
    import Inventory from "./routes/inventory/Inventory.svelte";
    import Title from "./routes/menu/title/Title.svelte";
    import Multiplayer from "./routes/menu/multiplayer/Multiplayer.svelte";
    import AltManager from "./routes/menu/altmanager/AltManager.svelte";
    import Singleplayer from "./routes/menu/singleplayer/Singleplayer.svelte";
    import ProxyManager from "./routes/menu/proxymanager/ProxyManager.svelte";
    import None from "./routes/none/None.svelte";
    import Disconnected from "./routes/menu/disconnected/Disconnected.svelte";
    import Connecting from "./routes/menu/connecting/Connecting.svelte";
    import BasicMenu from "./routes/menu/basicmenu/BasicMenu.svelte";
    import Browser from "./routes/browser/Browser.svelte";
    import TabbedClickGui from "./routes/clickgui/TabbedClickGui.svelte";
    import {intToRgba, rgbaToHex} from "./integration/util";
    import type {ThemeColorChangeEvent} from "./integration/events";
    import {updateMenuMotion} from "./routes/menu/common/background";
    import Menu from "./routes/menu/common/Menu.svelte";
    import MenuContent from "./routes/menu/common/MenuContent.svelte";
    import {push} from "./integration/router";

    const menuRoutes = {
        "/title": Title,
        "/multiplayer": Multiplayer,
        "/altmanager": AltManager,
        "/singleplayer": Singleplayer,
        "/proxymanager": ProxyManager,
    };

    const routes = {
        "/clickgui": TabbedClickGui,
        "/hud": Hud,
        "/inventory": Inventory,
        "/none": None,
        "/connecting": Connecting,
        "/disconnected": Disconnected,
        "/basicmenu": BasicMenu,
        "/browser": Browser
    };

    const SURFACE_TINT_MIX = 18;

    function isMenuRoute(route: string): boolean {
        return route in menuRoutes;
    }

    async function changeRoute(name: string) {
        const nextRoute = `/${name}`;
        if (!isMenuRoute($location) || !isMenuRoute(nextRoute)) {
            cleanupListeners();
        }

        console.log(`[Router] Redirecting to ${name}`);
        await push(nextRoute);
        await confirmVirtualScreen(name);
    }

    function setThemeColor(name: string, value: string) {
        document.documentElement.style.setProperty(`--${name}`, value);
    }

    function themeColorToHex(value: number) {
        return rgbaToHex(intToRgba(value));
    }

    function mixColors(leftColor: string, rightColor: string, strength: number) {
        return `color-mix(in srgb, ${leftColor} ${100 - strength}%, ${rightColor})`;
    }

    function applyAccentColor(color: number) {
        setThemeColor("accent-color", themeColorToHex(color));
    }

    function applyTintColor(defaultSurfaceColor: string, color: number) {
        setThemeColor("surface-color", mixColors(defaultSurfaceColor, themeColorToHex(color), SURFACE_TINT_MIX));
    }

    onMount(async () => {
        const {metadata, id, colors, settings} = await getClientTheme();
        for (const name of ["Add", "Exit"] as const) {
            const color = colors?.[name === "Add" ? "add" : "exit"];
            setThemeColor(name.toLowerCase() + "-color", typeof color === "number" ? themeColorToHex(color) : metadata.colors[name]);
        }
        if (id === metadata.id) {
            updateMenuMotion("MenuAnimations", settings?.menuAnimations);
            updateMenuMotion("MenuAnimationSpeed", settings?.menuAnimationSpeed);
            updateMenuMotion("MenuShift", settings?.menuShift);
            listenAlways("valueChanged", ({value}) => updateMenuMotion(value.name, value.value));
        }
        const defaultSurfaceColor = metadata.colors.Tint;
        if (typeof colors?.accent === "number") {
            applyAccentColor(colors.accent);
        } else {
            setThemeColor("accent-color", metadata.colors.Accent);
        }
        if (typeof colors?.tint === "number") {
            applyTintColor(defaultSurfaceColor, colors.tint);
        } else {
            setThemeColor("surface-color", defaultSurfaceColor);
        }

        await insertPersistentData();

        listenAlways("themeColorChange", async (event: ThemeColorChangeEvent) => {
            if (event.themeId !== id) {
                return;
            }

            switch (event.name) {
                case "Add":
                case "Exit":
                    setThemeColor(event.name.toLowerCase() + "-color", themeColorToHex(event.value));
                    break;
                case "Accent":
                    applyAccentColor(event.value);
                    break;
                case "Tint":
                    applyTintColor(defaultSurfaceColor, event.value);
                    break;
            }
        });

        if (isStatic) {
            return;
        }

        let screenRevision = 0;

        async function syncVirtualScreen() {
            const revision = ++screenRevision;
            const virtualScreen = await getVirtualScreen();
            // A screen event can arrive while the snapshot is in flight.
            if (revision === screenRevision) {
                await changeRoute(virtualScreen.name || "none");
            }
        }

        listenAlways("socketReady", syncVirtualScreen);

        listenAlways("virtualScreen", async (event: any) => {
            ++screenRevision;
            console.log(`[Router] Virtual screen change to ${event.screenName}`);
            const action = event.action;

            switch (action) {
                case "close":
                    await changeRoute("none");
                    break;
                case "open":
                    await changeRoute(event.screenName || "none");
                    break;
            }
        });

        await syncVirtualScreen();
    });
</script>

<main>
    {#if isMenuRoute($location)}
        <Menu>
            {#key $location}
                <MenuContent>
                    <Router routes={menuRoutes}/>
                </MenuContent>
            {/key}
        </Menu>
    {:else}
        <Router {routes}/>
    {/if}
</main>
