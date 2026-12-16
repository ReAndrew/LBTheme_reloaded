<script lang="ts">
    import Header from "./header/Header.svelte";
    import MenuBackground from "./MenuBackground.svelte";
    import {menuMotion} from "./background";
    import {fly} from "svelte/transition";

    $: timing = $menuMotion.enabled ? 100 / $menuMotion.speed : 0;
</script>

<MenuBackground/>

<div class="menu">
    <div in:fly|global={{duration: 180 * timing, y: -20}}>
        <Header/>
    </div>

    <div class="menu-wrapper">
        <slot/>
    </div>
</div>

<style lang="scss">
  .menu {
    padding: 50px;
    display: flex;
    flex-direction: column;
    // Not sized in vh, which not every browser scales with zoom
    position: fixed;
    inset: 0;
  }

  .menu-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    will-change: transform;
  }

  @media screen and (max-width: 1366px) {
    .menu {
      zoom: 0.8;
    }
  }

  @media screen and (max-width: 1200px) {
    .menu {
      zoom: 0.5;
    }
  }

  @media screen and (max-height: 1100px) {
    .menu {
      zoom: 0.8;
    }
  }

  @media (max-height: 700px), (max-width: 740px) {
    .menu {
      zoom: 0.5;
    }
  }

  @media (max-height: 540px), (max-width: 560px) {
    .menu {
      zoom: 0.4;
    }
  }

  @media (max-width: 420px) {
    .menu {
      padding-inline: 20px;
    }
  }
</style>
