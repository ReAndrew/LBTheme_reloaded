<script lang="ts">
    export let max: number;
    export let value: number;
    export let color: string;
    export let alignRight: boolean;
    export let edge: string | null = null;
    export let saturation = 0;
    export let label: string | null = null;
    export let icon: string | null = null;
</script>

<div class="progress" class:align-right={alignRight}>
    {#if label}
        <div class="label">{label}</div>
    {/if}
    {#if icon}
        <img class="icon" src="img/hud/hotbar/icon-{icon}.svg" alt={icon}>
    {/if}
    <div
            class:align-right={alignRight}
            class="progress-bar"
            style:box-shadow={edge && value > 0 ? `inset 0 0 0 1px ${edge}` : null}
            style="width: {Math.floor(
            (value / max) * 100,
        )}%; background-color: {color};"
    ></div>
    {#if saturation > 0 && max > 0}
        <div class="saturation" aria-hidden="true"
             style:width={Math.min(100, saturation / max * 100) + "%"}></div>
    {/if}
</div>

<style lang="scss">

  .label {
    color: var(--hotbar-text-color);
    position: absolute;
    font-size: 14px;
    right: 5px;
    top: 50%;
    transform: translateY(-50%);
  }

  .icon {
    position: absolute;
    left: 5px;
    top: 50%;
    transform: translateY(-50%);
  }

  .progress {
    position: relative;
    border-radius: 5px;
    background-color: var(--hotbar-status-background-color);

    &.align-right {
      .label {
        left: 5px;
        right: unset;
      }

      .icon {
        right: 5px;
        left: unset;
      }
    }
  }

  .saturation {
    position: absolute;
    inset: 0 0 0 auto;
    border-radius: inherit;
    box-shadow: inset 0 0 0 2px var(--hotbar-saturation-color);
    pointer-events: none;
    transition: width 0.2s ease;
  }

  .progress-bar {
    border-radius: 5px;
    height: 20px;
    will-change: width;
    transition: ease width 0.2s;

    &.align-right {
      margin-left: auto;
    }
  }
</style>
