<script lang="ts">
    import type {ItemStack} from "../../../../integration/types";
    import {listen} from "../../../../integration/ws";
    import type {ClientPlayerInventoryEvent, PlayerInventory} from "../../../../integration/events";
    import ItemStackView from "./ItemStackView.svelte";
    import {onMount} from "svelte";
    import {getPlayerInventory} from "../../../../integration/rest";

    export let equipmentSlots = false;
    export let rowLength: number;
    export let backgroundColor: string = "var(--inventory-background-color)";
    export let gap: string = "0.5rem";
    export let getRenderedStacks: (inventory: PlayerInventory) => ItemStack[];

    let inventory: PlayerInventory | undefined;
    let stacks: ItemStack[] = [];

    listen("clientPlayerInventory", (data: ClientPlayerInventoryEvent) => {
        inventory = data.inventory;
    });

    onMount(async () => {
        inventory = await getPlayerInventory();
    });

    $: stacks = inventory ? getRenderedStacks(inventory) : [];
</script>

<div class="inventory" class:equipment={equipmentSlots} style="
    background-color: {backgroundColor};
    gap: {gap};
    --row-length: {rowLength};
">
    {#each stacks as stack (stack)}
        {#if equipmentSlots}
            <div class="equipment-slot" class:empty={stack.identifier === "minecraft:air"}>
                {#if stack.identifier !== "minecraft:air"}
                    <ItemStackView {stack}/>
                {/if}
            </div>
        {:else}
            <ItemStackView {stack}/>
        {/if}
    {/each}
</div>

<style lang="scss">
  @use "../equipment-slot" as *;

  .inventory.equipment {
    padding: 0;
    grid-template-columns: repeat(var(--row-length), max-content);
  }

  .equipment-slot {
    @include equipment-slot;
    display: grid;
    place-items: center;

    &.empty {
      visibility: hidden;
    }
  }

  .inventory {
    padding: 4px;
    border-radius: 5px;
    display: grid;
    grid-template-columns: repeat(var(--row-length), 1fr);
  }
</style>
