<script lang="ts">
    import ToolTip from "../ToolTip.svelte";
    import {createEventDispatcher} from "svelte";

    export let title: string;
    export let icon: string;
    export let hoverColor: string | undefined = undefined;

    const dispatch = createEventDispatcher();
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="icon-button" on:click={() => dispatch("click")}>
    <ToolTip text={title}/>

    <div class="icon">
        {#if hoverColor}
            <span class="brand" style:--brand={hoverColor}
                  style:mask-image={'url("img/menu/icon-' + icon + '.svg")'} role="img" aria-label={title}></span>
        {:else}
            <img src="img/menu/icon-{icon}.svg" alt={icon}>
        {/if}
    </div>
</div>

<style lang="scss">
  .icon-button {
    position: relative;
  }

  .brand {
    width: 42px;
    height: 40px;
    background-color: white;
    mask-position: center;
    mask-size: contain;
    mask-repeat: no-repeat;
    transition: background-color 160ms ease-in-out;
  }

  .icon-button:hover .brand {
    background-color: var(--brand);
  }

  .icon {
    height: 58px;
    width: 58px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
</style>