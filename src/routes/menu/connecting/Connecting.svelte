<script lang="ts">
    import MenuBackground from "../common/MenuBackground.svelte";
    import {onMount} from "svelte";
    import {getConnectionDetails, getGameWindow} from "../../../integration/rest";
    import {listen} from "../../../integration/ws";
    import type {ConnectionDetails, GameWindow} from "../../../integration/types";
    import type {ConnectionDetailsEvent} from "../../../integration/events";

    import {menuMotion} from "../common/background";

    interface Part {
        text: string;
        value?: boolean;
    }

    let details = $state<ConnectionDetails | null>(null);
    let gameWindow = $state<GameWindow | null>(null);
    let innerHeight = $state(0);

    // One GUI pixel and the GUI row under the status text, which the client draws at height / 2 - 80
    const guiPixel = $derived(gameWindow ? innerHeight / gameWindow.height * gameWindow.scaleFactor : 0);
    const top = $derived(gameWindow ? (Math.floor(gameWindow.scaledHeight / 2) - 62) * guiPixel : 0);
    const parts = $derived(details ? sentence(details) : []);

    function sentence({remoteAddress, serverAddress, proxy}: ConnectionDetails): Part[] {
        if (proxy) {
            return [
                {text: "Through proxy "},
                {text: remoteAddress, value: true},
                {text: " to "},
                {text: serverAddress, value: true}
            ];
        }

        return [
            {text: "Direct to "},
            {text: serverAddress, value: true},
            {text: ` (${remoteAddress})`}
        ];
    }

    async function updateGameWindow() {
        gameWindow = await getGameWindow();
    }

    listen("scaleFactorChange", updateGameWindow);

    listen("connectionDetails", (event: ConnectionDetailsEvent) => {
        details = event.details;
    });

    onMount(async () => {
        await updateGameWindow();
        const current = await getConnectionDetails();
        // An event received while fetching is newer
        details ??= current;
    });
</script>

<svelte:window bind:innerHeight onresize={updateGameWindow}/>

<MenuBackground overlay/>
{#if details && gameWindow}
    <div class="connection-details" class:motion={$menuMotion.enabled} style:--period={150 / $menuMotion.speed + "s"} style="top: {top}px; font-size: {Math.max(12, 4 * guiPixel)}px">
        {#each parts as part}<span class:value={part.value}>{part.text}</span>{/each}
    </div>
{/if}

<style lang="scss">
  .connection-details {
    pointer-events: none;
    margin: auto;
    width: fit-content;
    max-width: 85vw;
    padding: .75em 1.5em;
    border: 1px solid #ffffff20;
    border-radius: .8em;
    background: #090b21cc;
    overflow: hidden;
    text-overflow: ellipsis;

    &::after {
      content: "";
      position: absolute;
      inset: auto 25% 0;
      height: 2px;
      background: linear-gradient(90deg, transparent, var(--accent-color), transparent);
    }

    @media (prefers-reduced-motion: no-preference) {
      &.motion::after { animation: progress var(--period) ease-in-out infinite alternate; }
    }

    position: fixed;
    left: 0;
    right: 0;
    text-align: center;
    white-space: pre;
    color: var(--menu-text-dimmed-color);
    text-shadow: 0 1px 3px var(--menu-base-68-color);
  }

  @keyframes progress {
    from { transform: translateX(-50%); }
    to { transform: translateX(50%); }
  }

  .value {
    color: var(--menu-text-color);
    font-weight: 500;
  }
</style>
