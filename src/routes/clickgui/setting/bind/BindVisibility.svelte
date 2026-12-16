<script lang="ts">
    import {createEventDispatcher, onMount} from "svelte";
    import {getModules} from "../../../../integration/rest";
    import type {ModuleSetting} from "../../../../integration/types";
    import {listen} from "../../../../integration/ws";
    import {convertToSpacedString, spaceSeperatedNames} from "../../../../theme/theme_config";
    import {UNKNOWN_KEY} from "../../../../util/utils";

    export let setting: ModuleSetting;
    const dispatch = createEventDispatcher();
    let names: string[] = [];
    $: hidden = new Set(String(setting.value).split(",").filter(Boolean));

    async function refresh() {
        names = (await getModules()).filter(m => m.keyBind.boundKey !== UNKNOWN_KEY).map(m => m.name);
    }

    onMount(refresh);
    listen("valueChanged", e => {
        if (e.value.name === "Bind") void refresh();
    });

    function toggle(name: string) {
        if (!hidden.delete(name)) hidden.add(name);
        setting.value = [...hidden].join(",");
        dispatch("change");
    }
</script>

<fieldset>
    <legend>Visible modules</legend>
    {#each names as name (name)}
        <label>
            <input type="checkbox" checked={!hidden.has(name)} on:change={() => toggle(name)}/>
            <span title={name}>{$spaceSeperatedNames ? convertToSpacedString(name) : name}</span>
        </label>
    {:else}
        No key bindings
    {/each}
</fieldset>

<style>
    fieldset {
        border: 0;
        min-width: 0;
        padding: 4px 0;
        color: var(--clickgui-text-color);
        font-size: 12px;
    }
    legend { font-weight: 600; }
    label {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 4px 0;
        cursor: pointer;
    }
    input { accent-color: var(--accent-color); cursor: pointer; }
    span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
