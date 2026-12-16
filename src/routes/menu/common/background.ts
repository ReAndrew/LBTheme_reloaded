import {writable} from "svelte/store";
import {persistentDataLoaded, setItem} from "../../../integration/persistent_storage";

const key = "lb_reloaded.animateBackground";
export const clientMenuOpen = writable(false);
export const animateBackground = writable(true);

persistentDataLoaded.then(() => {
    animateBackground.set(localStorage.getItem(key) !== "false");
});

export function toggleBackgroundAnimation() {
    animateBackground.update(enabled => {
        void setItem(key, String(!enabled));
        return !enabled;
    });
}

export const menuMotion = writable({enabled: true, speed: 100, shift: 20});

export function updateMenuMotion(name: string, value: unknown) {
    if (name === "MenuAnimations" && typeof value === "boolean") {
        menuMotion.update(m => ({...m, enabled: value}));
    } else if (name === "MenuAnimationSpeed" && typeof value === "number") {
        menuMotion.update(m => ({...m, speed: Math.max(50, Math.min(200, value))}));
    } else if (name === "MenuShift" && typeof value === "number") {
        menuMotion.update(m => ({...m, shift: Math.max(0, Math.min(80, value))}));
    }
}
