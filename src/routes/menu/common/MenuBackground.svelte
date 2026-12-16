<script lang="ts">
    import nebula from "./backgrounds/nebula.svg?url";
    import aurora from "./backgrounds/aurora.svg?url";
    import stars from "./backgrounds/stars.svg?url";
    import flares from "./backgrounds/flares.svg?url";
    import eastPlanet from "./backgrounds/east-planet.svg?url";
    import westPlanet from "./backgrounds/west-planet.svg?url";
    import {location} from "svelte-spa-router";
    import {animateBackground, clientMenuOpen, menuMotion} from "./background";
    export let overlay = false;

    const layers = [nebula, aurora, stars, flares, eastPlanet, westPlanet];
    $: timing = $menuMotion.enabled ? 100 / $menuMotion.speed : 0;
    $: shifted = $location !== "/title" || $clientMenuOpen;
</script>

<div class="backdrop" class:shifted class:overlay style:--travel={$menuMotion.shift + "px"} style:--timing={timing} aria-hidden="true">
    {#if $animateBackground}
        {#each layers as src, index (src)}
            <img {src} class:east={src === eastPlanet} class:west={src === westPlanet}
                 style:--duration={620 - index * 20 + "ms"} alt=""/>
        {/each}
    {:else}
        <img src="backgrounds/background.png" alt=""/>
    {/if}
</div>

<style lang="scss">
  // Keep the distance independent of the menu's responsive zoom.
  .backdrop {
    position: fixed;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    background: #07091a;
  }

  .backdrop img {
    position: absolute;
    top: 0;
    right: 0;
    width: calc(100% + var(--travel));
    height: 100%;
    object-fit: cover;
  }

  .backdrop.shifted img {
    transform: translateX(calc(var(--travel) + var(--extra-travel, 0px)));

    &.east {
      --extra-travel: min(calc(var(--travel) * 0.6), 2vw);
    }

    &.west {
      --extra-travel: var(--travel);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .backdrop img {
      transition: transform calc(var(--duration, 570ms) * var(--timing)) cubic-bezier(0.22, 0.61, 0.36, 1);
    }
  }

  // Keep Minecraft's own controls visible behind the browser overlay.
  .overlay {
    mask-image: radial-gradient(ellipse 68% 85% at center, transparent 48%, black 100%);
  }
</style>
