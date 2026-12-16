<script lang="ts">
    import OptionBar from "../common/optionbar/OptionBar.svelte";
    import MenuList from "../common/menulist/MenuList.svelte";
    import BottomButtonWrapper from "../common/buttons/BottomButtonWrapper.svelte";
    import ButtonContainer from "../common/buttons/ButtonContainer.svelte";
    import IconTextButton from "../common/buttons/IconTextButton.svelte";
    import Search from "../common/Search.svelte";
    import MenuListItem from "../common/menulist/MenuListItem.svelte";
    import MenuListItemButton from "../common/menulist/MenuListItemButton.svelte";
    import {onDestroy, onMount} from "svelte";
    import {persistentDataLoaded, setItem} from "../../../integration/persistent_storage";
    import {
        openLink,
        connectToServer,
        getClientInfo,
        getLanServers,
        getModule,
        getProtocols,
        getSelectedProtocol,
        getSpooferSettings,
        openScreen,
        orderServers,
        removeServer as removeServerRest,
        setModuleEnabled,
        setSelectedProtocol,
        setSpooferSettings
    } from "../../../integration/rest";
    import type {ClientInfo, ConfigurableSetting, Protocol, Server} from "../../../integration/types";
    import TextComponent from "../common/TextComponent.svelte";
    import MenuListItemTag from "../common/menulist/MenuListItemTag.svelte";
    import SingleSelect from "../common/setting/select/SingleSelect.svelte";
    import {REST_BASE} from "../../../integration/host";
    import AddServerModal from "./AddServerModal.svelte";
    import DirectConnectModal from "./DirectConnectModal.svelte";
    import EditServerModal from "./EditServerModal.svelte";
    import ButtonSetting from "../common/setting/ButtonSetting.svelte";
    import WrappedSetting from "../common/setting/WrappedSetting.svelte";
    import SwitchSetting from "../common/setting/SwitchSetting.svelte";
    import {
        clearServerPrefetch,
        lanServersStore,
        prefetchServers,
        refreshServersStore,
        serversStore
    } from "./server_store";

    import PlayerCount from "./PlayerCount.svelte";

    const favoritesKey = "lb_reloaded.favoriteServers";
    let favorites = new Set<string>();
    let ready = false;

    function saveFavorites() {
        favorites = new Set(favorites);
        void setItem(favoritesKey, JSON.stringify([...favorites]));
    }

    function toggleFavorite(address: string) {
        if (!favorites.delete(address)) favorites.add(address);
        saveFavorites();
    }

    function serverEdited(event: CustomEvent<{address: string}>) {
        const old = currentEditServer?.address;
        if (old && old !== event.detail.address && favorites.has(old)) {
            if (!servers.some(s => s.id !== currentEditServer?.id && s.address === old)) favorites.delete(old);
            favorites.add(event.detail.address);
            saveFavorites();
        }
        return refreshServers();
    }

    const gridKey = "lb_reloaded.serverGrid";
    let grid = false;
    persistentDataLoaded.then(() => {
        try {
            const stored = JSON.parse(localStorage.getItem(favoritesKey) ?? "[]");
            if (Array.isArray(stored)) favorites = new Set(stored.filter(a => typeof a === "string"));
        } catch {
            // Ignore malformed storage from an earlier session.
        }
        ready = true;
        grid = localStorage.getItem(gridKey) === "true";
    });

    function toggleGrid() {
        grid = !grid;
        void setItem(gridKey, String(grid));
    }

    let onlineOnly = false;
    let searchQuery = "";
    let addServerModalVisible = false;
    let directConnectModalVisible = false;

    let editServerModalVisible = false;
    let currentEditServer: Server | null = null;

    $: {
        let combined = [
            ...servers.filter(s => favorites.has(s.address)),
            ...servers.filter(s => !favorites.has(s.address)),
            ...lanServers
        ];
        if (onlineOnly) {
            combined = combined.filter(s => s.ping > 0);
        }
        if (searchQuery) {
            combined = combined.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
        }
        renderedServers = combined;
    }

    let clientInfo: ClientInfo | null = null;
    let autoConfig = false;
    let spooferConfigurable: ConfigurableSetting | null = null;
    $: servers = $serversStore;
    $: lanServers = $lanServersStore;
    let renderedServers: Server[] = [];
    let protocols: Protocol[] = [];
    let selectedProtocol: Protocol = {
        name: "",
        version: -1
    };

    let lanPollInterval: ReturnType<typeof setInterval> | null = null;

    onMount(async () => {
        prefetchServers();

        const [info, spoofer, autoConfigModule, loadedProtocols, currentProtocol] = await Promise.all([
            getClientInfo(),
            getSpooferSettings(),
            getModule("AutoConfig"),
            getProtocols(),
            getSelectedProtocol()
        ]);

        clientInfo = info;
        spooferConfigurable = spoofer;
        autoConfig = autoConfigModule.enabled;
        protocols = loadedProtocols;
        selectedProtocol = currentProtocol;

        // Poll for LAN servers every 3 seconds
        lanPollInterval = setInterval(refreshLanServers, 3000);
    });

    async function refreshServers() {
        await refreshServersStore();
    }

    async function refreshLanServers() {
        lanServersStore.set(await getLanServers());
    }

    onDestroy(() => {
        if (lanPollInterval !== null) {
            clearInterval(lanPollInterval);
        }
        clearServerPrefetch();
    });

    async function removeServer(server: Server) {
        if (!ready || server.lan || favorites.has(server.address)) return;
        await removeServerRest(server.id);
        await refreshServers();
    }

    function getPingColor(ping: number) {
        if (ping < 0) {
            return "#E84C3D";
        }

        if (ping <= 50) {
            return "#2DCC70";
        } else if (ping <= 100) {
            return "#F1C40F";
        } else {
            return "#E84C3D";
        }
    }

    async function changeProtocolVersion(e: CustomEvent<{ value: string }>) {
        const p = protocols.find(p => p.name == e.detail.value);
        if (!p) {
            return;
        }

        await setSelectedProtocol(p);
        selectedProtocol = await getSelectedProtocol();
    }

    async function handleServerSort(e: CustomEvent<{ newOrder: number[]; complete: () => void }>) {
        try {
            // Drag indices refer to the grouped view, while the API expects original IDs.
            const ordered = e.detail.newOrder.map(index => renderedServers[index]);
            await orderServers(ordered.map(server => server.id));
            await refreshServers();
        } finally {
            e.detail.complete();
        }
    }

    function handleSearch(e: CustomEvent<{ query: string }>) {
        searchQuery = e.detail.query;
    }

    function editServer(server: Server) {
        currentEditServer = server;
        editServerModalVisible = true;
    }

    async function updateSpooferSettings() {
        if (!spooferConfigurable) {
            return;
        }

        await setSpooferSettings(spooferConfigurable);
        spooferConfigurable = await getSpooferSettings();
    }

    async function updateAutoConfigState() {
        await setModuleEnabled("AutoConfig", autoConfig);
    }
</script>

<AddServerModal bind:visible={addServerModalVisible} on:serverAdd={refreshServers}/>

{#if currentEditServer}
    <EditServerModal bind:visible={editServerModalVisible} address={currentEditServer.address}
                     name={currentEditServer.name} on:serverEdit={serverEdited} id={currentEditServer.id}
                     favorite={favorites.has(currentEditServer.address)} {ready}
                     on:toggleFavorite={() => currentEditServer && toggleFavorite(currentEditServer.address)}
                     resourcePackPolicy={currentEditServer.resourcePackPolicy}/>
{/if}

<DirectConnectModal bind:visible={directConnectModalVisible}/>

<OptionBar>
    <div class="server-tools">
        <div class="filters">
            <Search on:search={handleSearch}/>
            <button class="view-toggle" type="button" aria-label="Grid view" aria-pressed={grid}
                    title={grid ? "List view" : "Grid view"} on:click={toggleGrid}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" aria-hidden="true">
                    {#if grid}
                        <path d="M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13"/>
                    {:else}
                        <rect x="3" y="3" width="7" height="7" rx="1"/>
                        <rect x="14" y="3" width="7" height="7" rx="1"/>
                        <rect x="3" y="14" width="7" height="7" rx="1"/>
                        <rect x="14" y="14" width="7" height="7" rx="1"/>
                    {/if}
                </svg>
                <span>{grid ? "List" : "Grid"}</span>
            </button>

            <div class="server-switches">
                <SwitchSetting title="Online only" bind:value={onlineOnly}/>
                <SwitchSetting title="Auto Config" bind:value={autoConfig} on:change={updateAutoConfigState}/>
            </div>
        </div>
        <div class="connection-tools">
            {#if spooferConfigurable}
                <WrappedSetting bind:value={spooferConfigurable} on:change={updateSpooferSettings} path="multiplayer.spoofer"/>
            {/if}
            {#if clientInfo && clientInfo.viaFabricPlus}
                <SingleSelect outlined title="Version" value={selectedProtocol.name} options={protocols.map(p => p.name)}
                              on:change={changeProtocolVersion}/>
                <ButtonSetting title="VFP" on:click={() => openScreen("viafabricplus_protocol_selection")}/>
            {:else}
                <ButtonSetting title="Install VFP" on:click={() => openLink("VIAFABRICPLUS")}/>
            {/if}
        </div>
    </div>
</OptionBar>

<MenuList {grid} sortable={renderedServers.length === servers.length && lanServers.length === 0} elementCount={servers.length}
          on:sort={handleServerSort}>
    {#each renderedServers as server (server.id)}
        <MenuListItem {grid} imageText={server.ping > 0 ? `${server.ping}ms` : null}
                      imageTextBackgroundColor={getPingColor(server.ping)}
                      image={server.ping < 0 || !server.icon
                        ? `${REST_BASE}/api/v1/client/resource?id=minecraft:textures/misc/unknown_server.png`
                        :`data:image/png;base64,${server.icon}`}
                      title={server.name}
                      on:dblclick={() => connectToServer(server.address)}>
            <TextComponent allowPreformatting={true} preFormattingMonospace={false} slot="subtitle"
                           fontSize={18}
                           textComponent={server.label}/>

            <svelte:fragment slot="tag">
                {#if server.lan}
                    <MenuListItemTag text="LAN"/>
                {/if}
                {#if server.ping > 0}
                    <PlayerCount {server}/>
                    <MenuListItemTag text={server.version}/>
                {/if}
            </svelte:fragment>

            <svelte:fragment slot="active-visible">
                {#if !server.lan}
                    {#if ready && !favorites.has(server.address)}
                        <MenuListItemButton title="Remove" icon="trash" on:click={() => removeServer(server)}/>
                    {/if}
                    <MenuListItemButton title="Edit" icon="pen-2" on:click={() => editServer(server)}/>
                {/if}
            </svelte:fragment>

            <svelte:fragment slot="always-visible">
                <MenuListItemButton title="Join" icon="play" on:click={() => connectToServer(server.address)}/>
            </svelte:fragment>
        </MenuListItem>
    {/each}
</MenuList>

<BottomButtonWrapper>
    <ButtonContainer>
        <IconTextButton icon="icon-plus-circle.svg" title="Add" variant="success" on:click={() => addServerModalVisible = true}/>
        <IconTextButton icon="icon-plane.svg" title="Direct" on:click={() => directConnectModalVisible = true}/>
        <IconTextButton icon="icon-refresh.svg" title="Refresh" on:click={refreshServers}/>
    </ButtonContainer>

    <ButtonContainer>
        <IconTextButton icon="icon-back.svg" title="Back" on:click={() => openScreen("title")}/>
    </ButtonContainer>
</BottomButtonWrapper>

<style>
    .server-tools, .filters, .connection-tools {
        display: flex;
        align-items: center;
        gap: 12px 18px;
    }

    .server-tools {
        width: 100%;
        min-width: 0;
        flex-wrap: wrap;
    }

    .filters {
        flex: 1 1 460px;
        min-width: 0;
    }

    .filters > :global(.search) {
        height: 46px;
        padding-block: 0;
        font-size: 16px;
    }

    .connection-tools {
        flex: 0 1 auto;
        min-width: 0;
        flex-wrap: wrap;
        gap: 12px;
    }

    .connection-tools > :global(.wrapped-setting) {
        min-width: 0;
        width: 220px;
    }

    .connection-tools > :global(.wrapped-setting > .nested-settings) {
        width: 340px;
        left: 0;
    }

    .connection-tools > :global(.select) {
        min-width: 0;
        width: 190px;
    }

    .connection-tools > :global(.wrapped-setting.has-nested-settings > .header),
    .connection-tools > :global(.select > .header) {
        height: 46px;
        padding: 0 12px;
        column-gap: 8px;
    }

    .server-switches :global(.switch-setting .title),
    .connection-tools :global(.configurable-title),
    .connection-tools > :global(.select > .header > .title),
    .connection-tools > :global(.select .option) {
        font-size: 16px;
    }

    .connection-tools > :global(.select > .header > .title) {
        line-height: 1.15;
        overflow-wrap: anywhere;
        overflow: hidden;
        max-height: 2.3em;
    }

    .connection-tools > :global(.select .option) {
        padding: 9px 12px;
    }

    .connection-tools > :global(.button-setting) {
        flex: 0 0 auto;
        min-width: 54px;
        height: 46px;
        padding: 0 8px;
        font-size: 16px;
        white-space: nowrap;
    }

    .server-switches {
        display: grid;
        gap: 6px;
        white-space: nowrap;
    }

    .view-toggle {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 0 16px;
        font: 500 16px "Inter", sans-serif;
        box-sizing: border-box;
        flex: 0 0 100px;
        height: 46px;
        background: var(--menu-search-background-color);
        color: var(--menu-text-color);
        border: 0;
        border-radius: 5px;
        cursor: pointer;
        transition: background-color 160ms ease-in-out;
    }

    .view-toggle:hover, .view-toggle:focus-visible, .view-toggle[aria-pressed="true"] {
        background: var(--accent-color);
    }
    @media (max-width: 1440px) {
        .view-toggle {
            flex-basis: 46px;
            padding: 0;
        }

        .view-toggle span {
            display: none;
        }
    }
</style>
