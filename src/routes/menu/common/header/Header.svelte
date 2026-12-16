<script lang="ts">
    import LiquidBounceLogo from "../../../../components/LiquidBounceLogo.svelte";
    import {menuMotion} from "../background";
    import Account from "./account/Account.svelte";
    import AnimatedLogo from "./AnimatedLogo.svelte";
    import Notifications from "./Notifications.svelte";
    import {listen} from "../../../../integration/ws";
    import {location} from "svelte-spa-router";
    import type {
        AccountManagerAdditionEvent,
        AccountManagerLoginEvent,
        AccountManagerMessageEvent
    } from "../../../../integration/events";
    import {notification} from "./notification_store";
    import {isAnniversary} from "../../../../util/utils";

    let logo: HTMLDivElement;
    $: isTitle = $location === "/title";
    $: showAnniversaryLogo = isTitle && isAnniversary();

    function spinLogo() {
        const svg = logo.querySelector("svg");
        if (!$menuMotion.enabled || !svg || svg.getAnimations().length) return;
        svg.animate(
            [{transform: "rotate(0deg)"}, {transform: "rotate(360deg)"}],
            {duration: 680 * 100 / $menuMotion.speed, easing: "ease-in-out"}
        );
    }

    listen("accountManagerAddition", (e: AccountManagerAdditionEvent) => {
        if (!e.error) {
            notification.set({
                title: "AltManager",
                message: `Successfully added account ${e.username}`,
                error: false
            });
        } else {
            notification.set({
                title: "AltManager",
                message: e.error,
                error: true
            });
        }
    });

    listen("accountManagerMessage", (e: AccountManagerMessageEvent) => {
        notification.set({
            title: "AltManager",
            message: e.message,
            error: false
        });
    });

    listen("accountManagerLogin", (e: AccountManagerLoginEvent) => {
        if (!e.error) {
            notification.set({
                title: "AltManager",
                message: `Successfully logged in to account ${e.username}`,
                error: false
            });
        } else {
            notification.set({
                title: "AltManager",
                message: e.error,
                error: true
            });
        }
    });
</script>

<div class="header">
    <div class="logo-wrapper" bind:this={logo}>
        {#if showAnniversaryLogo}
            <AnimatedLogo/>
        {:else}
            <LiquidBounceLogo
                    width="261.263px"
                    height="98px"
                    badgeFill="var(--accent-color)"
            />
        {/if}
        {#if isTitle}
            <button type="button" class="spin-logo" aria-label="Spin LiquidBounce logo" on:click={spinLogo}></button>
        {/if}
    </div>

    <Notifications/>

    <Account/>
</div>

<style lang="scss">
  .header {
    position: relative;
    container-type: inline-size;
    display: flex;
    justify-content: space-between;
    margin-bottom: 60px;
    align-items: center;
  }

  .logo-wrapper {
    display: grid;
    position: relative;
    isolation: isolate;

    // Keep the clear area attached to the logo while the sky moves behind it.
    &::before {
      content: "";
      position: absolute;
      inset: -76px -146px;
      z-index: -1;
      pointer-events: none;
      background: radial-gradient(ellipse closest-side, #211b34 68%, transparent);
    }
  }

  .spin-logo {
    position: absolute;
    inset: 0 auto 0 0;
    width: 261.263px;
    border: none;
    background: transparent;
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid var(--accent-color);
      outline-offset: 5px;
    }
  }
</style>
