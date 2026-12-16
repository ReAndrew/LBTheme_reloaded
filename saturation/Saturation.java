package reloaded.hud;

import kotlin.Unit;
import net.ccbluex.liquidbounce.integration.interop.protocol.event.WebSocketSessionManager;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.loader.api.FabricLoader;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.minecraft.client.Minecraft;

/** Supply the one FoodData field missing from LiquidBounce 0.43.1's PlayerData. */
public final class Saturation implements ClientModInitializer {
    private float last = Float.NaN;
    private int refresh;

    @Override
    public void onInitializeClient() {
        // Skip incompatible clients without blocking a launcher upgrade.
        var version = FabricLoader.getInstance().getModContainer("liquidbounce").orElseThrow()
                .getMetadata().getVersion().getFriendlyString();
        if (!version.equals("0.43.1")) return;
        ClientTickEvents.END_CLIENT_TICK.register(this::update);
    }

    private void update(Minecraft client) {
        var sessions = WebSocketSessionManager.INSTANCE;
        if (client.player == null || sessions.isEmpty()) {
            last = Float.NaN;
            return;
        }

        float current = client.player.getFoodData().getSaturationLevel();
        // A newly opened HUD needs a snapshot even if food hasn't changed.
        if (!Float.isFinite(current) || (current == last && --refresh > 0)) return;
        last = current;
        refresh = 20;
        sessions.broadcast("{\"name\":\"reloadedSaturation\",\"event\":{\"value\":" + current + "}}",
                (session, error) -> Unit.INSTANCE);
    }
}
