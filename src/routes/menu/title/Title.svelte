<script lang="ts">
    import MainButton from "./buttons/MainButton.svelte";
    import ChildButton from "./buttons/ChildButton.svelte";
    import ConfettiBackground from "./ConfettiBackground.svelte";
    import {clientMenuOpen, toggleBackgroundAnimation} from "../common/background";
    import ButtonContainer from "../common/buttons/ButtonContainer.svelte";
    import IconTextButton from "../common/buttons/IconTextButton.svelte";
    import IconButton from "../common/buttons/IconButton.svelte";
    import {
        openLink,
        exitClient,
        getClientUpdate,
        openScreen,
        toggleBasicMode
    } from "../../../integration/rest";
    import {fly} from "svelte/transition";
    import {onDestroy, onMount} from "svelte";
    import {notification} from "../common/header/notification_store";
    import {isAnniversary} from "../../../util/utils";
    import {escapeLayer} from "../../../integration/escape";
    import {prefetchServers} from "../multiplayer/server_store";

    onDestroy(() => clientMenuOpen.set(false));

    onMount(() => {
        setTimeout(async () => {
            const clientUpdate = await getClientUpdate();

            if (clientUpdate.update) {
                notification.set({
                    title: `LiquidBounce ${clientUpdate.update.clientVersion} has been released!`,
                    message: `Download it from liquidbounce.net!`,
                    error: false,
                    delay: 99999999
                });
            }
        }, 2000);
    });

    function toggleButtons() {
        $clientMenuOpen = !$clientMenuOpen;
    }

    const layer = escapeLayer(toggleButtons);
    $: layer.setOpen($clientMenuOpen);
</script>

<div class="title-screen">
    {#if isAnniversary()}
        <ConfettiBackground/>
    {/if}

    <div class="content">
        <div class="main-buttons">
            {#if !$clientMenuOpen}
                <MainButton title="Singleplayer" icon="singleplayer" index={0}
                            on:click={() => openScreen("singleplayer")}/>

                <MainButton title="Multiplayer" icon="multiplayer" let:parentHovered
                            on:mouseenter={prefetchServers}
                            on:click={() => openScreen("multiplayer")} index={1}>
                    <ChildButton title="Realms" icon="realms" {parentHovered}
                                 on:click={() => openScreen("multiplayer_realms")}/>
                </MainButton>
                <MainButton title="LiquidBounce" icon="liquidbounce" on:click={toggleButtons} index={2}/>
                <MainButton title="Options" icon="options" on:click={() => openScreen("options")} index={3}/>
            {:else}
                <MainButton title="Proxy Manager" icon="proxymanager" on:click={() => openScreen("proxymanager")}
                            index={0}/>
                <MainButton title="Click GUI" icon="clickgui" on:click={() => openScreen("clickgui")} index={1}/>
                <!-- <MainButton title="Scripts" icon="scripts" index={2}/> -->
                <MainButton title="Back" icon="back-large" on:click={toggleButtons} index={2}/>
            {/if}
        </div>

        <div class="footer">
            <div class="additional-buttons" in:fly|global={{duration: 180, y: 20}}>
                <ButtonContainer>
                    <IconTextButton icon="icon-exit.svg" title="Exit" variant="danger" on:click={exitClient}/>
                    <IconTextButton icon="icon-eye.svg" title="Basic Mode" on:click={toggleBasicMode}/>
                    <IconButton icon="change-background" title="Toggle Animation" on:click={toggleBackgroundAnimation}/>
                </ButtonContainer>
            </div>

            <div class="social-buttons" in:fly|global={{duration: 180, y: 20}}>
                <ButtonContainer>
                    <IconButton title="Forum" icon="nodebb" hoverColor="#4699ff" on:click={() => openLink("MAINTAINER_FORUM")}/>
                    <IconButton title="GitHub" icon="github" on:click={() => openLink("MAINTAINER_GITHUB")}/>
                    <IconButton title="Discord" icon="discord" hoverColor="#5865f2" on:click={() => openLink("MAINTAINER_DISCORD")}/>
                    <IconButton title="Twitter" icon="twitter" hoverColor="#1da1f2" on:click={() => openLink("MAINTAINER_TWITTER")}/>
                    <IconButton title="YouTube" icon="youtube" hoverColor="#ff0033" on:click={() => openLink("MAINTAINER_YOUTUBE")}/>
                    <IconTextButton title="liquidbounce.net" icon="icon-liquidbounce.net.svg"
                                    on:click={() => openLink("CLIENT_WEBSITE")}/>
                </ButtonContainer>
            </div>
        </div>
    </div>
</div>

<style>
    .title-screen {
        position: relative;
        isolation: isolate;
        display: flex;
        flex: 1;
        flex-direction: column;
    }

    .content {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 20px;
    }

    .main-buttons {
        display: flex;
        flex-direction: column;
        row-gap: 25px;
    }

    .footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 15px;
    }

    @media (max-height: 440px) {
        .main-buttons {
            zoom: 0.8;
        }
    }
</style>
