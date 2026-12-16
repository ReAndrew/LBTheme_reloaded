<script lang="ts">
    import {onMount} from "svelte";
    import {getModules} from "../../../integration/rest";
    import {listen} from "../../../integration/ws";
    import {convertToSpacedString, spaceSeperatedNames} from "../../../theme/theme_config";
    import type {Module} from "../../../integration/types";
    import {UNKNOWN_KEY} from "../../../util/utils";
    import BindDisplay from "../../clickgui/setting/bind/BindDisplay.svelte";

    let {columns = "Two", hiddenModules = ""}: {columns?: string; hiddenModules?: string} = $props();
    let modules: Module[] = $state([]);
    const hidden = $derived(new Set(hiddenModules.split(",")));
    const visible = $derived(modules.filter(m => !hidden.has(m.name)));
    const double = $derived(columns === "Two" && visible.length > 1);

    async function updateModulesWithBinds() {
        modules = (await getModules()).filter(m => m.keyBind.boundKey !== UNKNOWN_KEY);
    }

    listen("moduleToggle", updateModulesWithBinds);
    listen("valueChanged", async (e) => {
        if (e.value.name === "Bind") {
            await updateModulesWithBinds();
        }
    })

    onMount(async () => {
        await updateModulesWithBinds();
    });
</script>

<div class="keybinds" class:double>
    <div class="header">
        <span class="title">Binds</span>
        <img class="icon" src="img/hud/keybinds/icon-keybinds.svg" alt="keybinds">
    </div>
    <div class="entries" style:--rows={Math.ceil(visible.length / 2)}>
        {#each visible as m (m.name)}
            <div class="row" class:enabled={m.enabled}>
                <span class="module-name">{$spaceSeperatedNames ? convertToSpacedString(m.name) : m.name}</span>
                <span class="key-bind" class:muted={!m.enabled}>
                    [<BindDisplay boundKey={m.keyBind.boundKey} modifiers={m.keyBind.modifiers}/>]
                </span>
            </div>
        {:else}
            <div class="no-binds">{modules.length ? "All binds hidden" : "No key bindings"}</div>
        {/each}
    </div>
</div>

<style lang="scss">

  .keybinds {
    width: max-content;
    border-radius: 5px;
    overflow: hidden;
    font-size: 14px;
    min-width: 150px;
    max-width: 200px;
  }

  .keybinds.double {
    min-width: 300px;
    max-width: 400px;

    .entries {
      grid-auto-flow: column;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: repeat(var(--rows), auto);
      column-gap: 20px;
    }
  }

  .header {
    background-color: var(--keybinds-background-color);
    padding: 7px 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .title {
      color: var(--keybinds-text-color);
      font-weight: 600;
    }

    .icon {
      width: 16px;
      height: 16px;
    }
  }

  .entries {
    display: grid;
    row-gap: 5px;
    background-color: var(--keybinds-header-background-color);
    padding: 6px 10px;
    color: var(--keybinds-text-color);

    .no-binds {
      font-style: italic;
      margin-bottom: 5px;
    }
  }

  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    min-width: 0;

    &.enabled {
      .module-name {
        color: var(--keybinds-enabled-color);
        font-weight: 500;
      }
    }

    .module-name {
      color: var(--keybinds-text-color);
      font-size: 14px;
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .key-bind {
      display: inline-flex;
      align-items: center;
      font-family: monospace;
      font-size: 11px;
      color: var(--keybinds-accent-color);
      font-weight: 600;
      flex-shrink: 0;
      min-width: max-content;

      &.muted {
        color: var(--keybinds-text-muted-color);
        font-weight: 500;
      }
    }
  }
</style>
