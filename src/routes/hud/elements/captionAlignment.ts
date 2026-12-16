import {writable} from "svelte/store";
import {persistentDataLoaded, setItem} from "../../../integration/persistent_storage";

// Remote previews may use the bundled HUD component without TextAlignment.
const key = "lb_reloaded.captionAlignment";
export const fallbackAlignment = writable("Right", set => {
    const read = () => set(localStorage.getItem(key) ?? "Right");
    persistentDataLoaded.then(read);
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
});

export function saveAlignment(value: string) {
    fallbackAlignment.set(value);
    void setItem(key, value);
}
