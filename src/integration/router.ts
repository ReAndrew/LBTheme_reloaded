import {push as routerPush} from "svelte-spa-router";
import {getHashParams} from "./util";
import {writable, type Readable} from "svelte/store";

const routeChangeSequence = writable(0);

export const routeChangeStart: Readable<number> = {
    subscribe: routeChangeSequence.subscribe
};

export function push(location: string): Promise<void> {
    routeChangeSequence.update(sequence => sequence + 1);
    // Keep the client's API port available when Vite reloads the current screen.
    const port = getHashParams().get("port");
    return routerPush(port ? `${location}?port=${encodeURIComponent(port)}` : location);
}
