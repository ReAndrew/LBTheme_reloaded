<script lang="ts">
    import type {Component} from "svelte";
    import {fly} from "svelte/transition";
    import {scaleFactor} from "../clickgui_store";

    type Tab = {
        title: string;
        content: Component;
    };

    let {tabs, activeTab = $bindable(0)} = $props<{
        tabs: Tab[];
        activeTab?: number;
    }>();

    const Active = $derived(tabs[activeTab]?.content);
</script>

<div class="tabs" transition:fly={{duration: 150, y: -15}}>
    <div class="available-tabs" style="--scale: {$scaleFactor / 2}; --index: {activeTab}">
        {#each tabs as tab, index (tab.title)}
            <button
                    class="tab-button"
                    class:active={index === activeTab}
                    aria-pressed={index === activeTab}
                    onclick={() => (activeTab = index)}
                    type="button"
            >
                {tab.title}
            </button>
        {/each}
    </div>

    {#key activeTab}
        <div class="content">
            {#if Active}
                {@render Active()}
            {/if}
        </div>
    {/key}
</div>

<style lang="scss">

  .available-tabs {
    position: fixed;
    top: calc(15px * var(--scale));
    left: 50%;
    transform: translateX(-50%) scale(var(--scale));
    transform-origin: top;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    gap: 5px;
    padding: 6px;
    border-radius: 999px;
    background-color: var(--clickgui-tabs-background-color);
    box-shadow: 0 0 10px var(--clickgui-tabs-shadow-color);
    z-index: 9999999999;
  }

  .available-tabs::before {
    content: "";
    position: absolute;
    inset: 0;
    grid-column: 1 / 2;
    grid-row: 1 / 2;
    border-radius: inherit;
    background: var(--clickgui-tab-active-background-color);
    border: 1px solid var(--clickgui-tab-active-border-color);
    transform: translateX(calc(var(--index) * (100% + 5px)));
    transition: transform 260ms ease-in-out;
    pointer-events: none;
  }

  .content {
    animation: appear 200ms ease-in-out;
  }

  @keyframes appear {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .tab-button {
    position: relative;
    white-space: nowrap;
    background: transparent;
    color: var(--clickgui-text-dimmed-color);
    padding: 6px 14px;
    font-size: 14px;
    font-weight: 600;
    border-radius: 999px;
    cursor: pointer;
    transition: ease background-color 0.2s, ease color 0.2s;
    border: solid 1px transparent;

    &:hover:not(.active) {
      color: var(--clickgui-text-color);
      background-color: var(--clickgui-tab-hover-background-color);
    }

    &.active {
      color: var(--clickgui-text-color);
    }
  }
</style>
