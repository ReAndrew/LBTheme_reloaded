<script lang="ts">
    import type {Server} from "../../../integration/types";
    import {portal} from "../../../integration/util";
    import MenuListItemTag from "../common/menulist/MenuListItemTag.svelte";
    import TextComponent from "../common/TextComponent.svelte";

    export let server: Server;
    let anchor: HTMLDivElement;
    let bounds: DOMRect | null = null;

    function show() {
        bounds = anchor.getBoundingClientRect();
    }
    function hide() {
        bounds = null;
    }
</script>

<svelte:window on:resize={hide} on:scroll|capture={hide}/>
<div class="count" bind:this={anchor} role="button" tabindex="0"
     on:mouseenter={show} on:mouseleave={hide} on:focus={show} on:blur={hide}
     on:keydown={e => e.key === "Escape" && hide()}>
    <MenuListItemTag text="{server.players.online}/{server.players.max} Players"/>
</div>
{#if bounds}
    <div use:portal class="players" role="tooltip"
         style:left={Math.max(8, Math.min(bounds.left, window.innerWidth - 288)) + "px"}
         style:top={bounds.top < window.innerHeight / 2 ? bounds.bottom + 6 + "px" : null}
         style:bottom={bounds.top >= window.innerHeight / 2 ? window.innerHeight - bounds.top + 6 + "px" : null}>
        {#each server.playerList ?? [] as player}
            <div><TextComponent textComponent={player} fontSize={15}/></div>
        {:else}
            {server.players.online ? "Player list unavailable" : "No players online"}
        {/each}
    </div>
{/if}

<style>
    .count { cursor: help; min-width: 0; }
    .players {
        position: fixed;
        z-index: 9999;
        max-width: min(250px, 80vw);
        max-height: 40vh;
        overflow: hidden;
        overflow-wrap: anywhere;
        background: #0d1026f5;
        border: 1px solid #ffffff30;
        border-radius: 10px;
        padding: 10px 14px;
        color: white;
        font-size: 15px;
        line-height: 1.4;
        pointer-events: none;
    }
</style>
