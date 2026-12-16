<script lang="ts">
    import {cubicOut} from "svelte/easing";
    import {fade} from "svelte/transition";
    import {escapeLayer} from "../../../../../integration/escape";

    export let closeOnInternalClick: boolean;
    export let outlined = false;

    let expanded = false;
    let selectElement: HTMLElement;
    let headerElement: HTMLElement;

    function revealOptions(node: HTMLElement) {
        if (!outlined) return fade(node, {duration: 140});
        return {
            duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200,
            easing: cubicOut,
            css: (_t: number, u: number) =>
                `transform: translateY(-${u * 100}%); clip-path: inset(${u * 100}% 0 0);`
        };
    }

    function handleWindowClick(e: MouseEvent) {
        if (!selectElement.contains(e.target as Node)) {
            expanded = false;
        }
    }

    function handleSelectClick(e:MouseEvent) {
        if (closeOnInternalClick) {
            expanded = !expanded;
        } else {
            if (!expanded) {
                expanded = true;
            } else {
                expanded = !headerElement.contains(e.target as Node);
            }
        }
    }

    const layer = escapeLayer(() => expanded = false);
    $: layer.setOpen(expanded);
</script>

<svelte:window on:click={handleWindowClick}/>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="select" class:outlined class:expanded bind:this={selectElement} on:click={handleSelectClick}>
    <div class="header" bind:this={headerElement}>
        <span class="title">
            <slot name="title"/>
        </span>
        <img src="img/menu/icon-select-arrow.svg" alt="expand">
    </div>
    {#if expanded}
        <div class="options" transition:revealOptions|global>
            <slot name="options"></slot>
        </div>
    {/if}
</div>

<style lang="scss">

  .select {
    cursor: pointer;
    min-width: 250px;
    position: relative;

    &.expanded {
      .header {
        border-radius: 5px 5px 0 0;
      }
    }
  }

  .outlined .options {
    box-sizing: border-box;
    border: 2px solid var(--accent-color);
    border-top: 0;
  }

  .header {
    background-color: var(--menu-select-header-background-color);
    padding: 20px;
    display: flex;
    column-gap: 20px;
    align-items: center;
    justify-content: space-between;
    border-radius: 5px;
    transition: ease border-radius .2s;

    .title {
      color: var(--menu-text-color);
      font-size: 20px;
      font-weight: 500;
    }
  }

  .options {
    position: absolute;
    z-index: 1000;
    width: 100%;
    border-radius: 0 0 5px 5px;
    max-height: 250px;
    overflow: auto;
    background-color: var(--menu-select-options-background-color);
  }
</style>
