package app.resenha.android;

import android.content.Intent;
import androidx.core.content.ContextCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lets the web app keep a call alive in the background: start() when joining a call, stop() when leaving. */
@CapacitorPlugin(name = "ResenhaCall")
public class CallPlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        Intent intent = new Intent(getContext(), CallService.class)
            .putExtra("title", call.getString("title", "Na call"))
            .putExtra("text", call.getString("text", "Toque para voltar à chamada"));
        try {
            ContextCompat.startForegroundService(getContext(), intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Não foi possível manter a chamada em segundo plano", e);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), CallService.class));
        call.resolve();
    }
}
