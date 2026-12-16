<script lang="ts">
    import Modal from "../common/modal/Modal.svelte";
    import SingleSelect from "../common/setting/select/SingleSelect.svelte";
    import ButtonSetting from "../common/setting/ButtonSetting.svelte";
    import IconTextInput from "../common/setting/IconTextInput.svelte";
    import {editServer as editServerRest} from "../../../integration/rest";
    import {createEventDispatcher} from "svelte";

    export let visible: boolean;
    export let name: string;
    export let address: string;
    export let resourcePackPolicy: string;
    export let id: number;
    export let favorite: boolean;
    export let ready: boolean;

    const dispatch = createEventDispatcher();

    $: disabled = validateInput(address, name);
    $: address = address.trim();

    function validateInput(address: string, name: string): boolean {
        return name.length === 0 || address.length === 0;
    }

    async function editServer() {
        if (disabled) {
            return;
        }
        await editServerRest(id, name, address, resourcePackPolicy);
        dispatch("serverEdit", {address});
        visible = false;
    }
</script>

<Modal bind:visible={visible} title="Edit Server">
    <IconTextInput title="Name" icon="info" bind:value={name}>
        <button class="star" type="button" disabled={!ready} aria-label="Favorite" aria-pressed={favorite}
                title={favorite ? "Remove from favorites" : "Add to favorites"}
                on:keydown={e => e.key === "Enter" && e.stopPropagation()} on:click={() => dispatch("toggleFavorite")}>
            <svg width="28" height="28" viewBox="0 0 24 24" stroke="currentColor"
                 stroke-width="2" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 2 15 8.5 22 9.5 17 14.5 18.2 22 12 18.5 5.8 22 7 14.5 2 9.5 9 8.5Z"/>
            </svg>
        </button>
    </IconTextInput>
    <IconTextInput title="Address" icon="server" bind:value={address}/>
    <SingleSelect title="Server Resource Packs" options={["Prompt", "Enabled", "Disabled"]} bind:value={resourcePackPolicy}/>
    <ButtonSetting title="Edit Server" on:click={editServer} {disabled} listenForEnter={true} inset={true}/>
</Modal>

<style>
    .star {
        display: grid;
        place-items: center;
        width: 64px;
        height: 64px;
        margin-left: 12px;
        border: 0;
        border-radius: 5px;
        background: var(--menu-button-background-color);
        color: var(--menu-text-color);
        fill: none;
        cursor: pointer;
    }

    .star:hover, .star[aria-pressed="true"] {
        color: #ffd360;
    }

    .star[aria-pressed="true"] {
        fill: currentColor;
    }
</style>
