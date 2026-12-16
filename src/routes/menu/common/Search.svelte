<script lang="ts">
    import {createEventDispatcher} from "svelte";
    import {escapeLayer} from "../../../integration/escape";

    let value = "";

    const dispatch = createEventDispatcher<{
        search: { query: string }
    }>();

    const layer = escapeLayer(() => {
        value = "";
        dispatch("search", {query: value});
    });
    $: layer.setOpen(value !== "");
</script>

<input class="search" type="text" placeholder="Search..." value={value}
       on:input={(event) => {
           value = event.currentTarget.value;
           dispatch("search", {query: value});
       }} spellcheck="false">

<style lang="scss">

  .search {
    background-color: var(--menu-search-background-color);
    border: none;
    color: var(--menu-text-color);
    font-family: "Inter", sans-serif;
    font-size: 20px;
    border-radius: 5px;
    border-bottom: solid 4px var(--menu-search-border-color);
    background-image: url("/img/menu/icon-search.svg");
    background-repeat: no-repeat;
    background-position: 20px center;
    padding: 20px 20px 20px 60px;
    min-width: 0;
    flex: 1;
  }
</style>