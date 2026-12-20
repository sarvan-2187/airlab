package com.weloveiqoo.airlab;

import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Speech for the Android app. The WebView has no speechSynthesis, so
 * packages/ai/src/speech.ts calls this instead. It lists the phone's voices
 * and speaks with the one the app picked (a male voice for Arjun and Kathir).
 * Only voices stored on the phone are used: a network voice would send the
 * text to a server, which AirLab promises never to do.
 */
@CapacitorPlugin(name = "AirlabSpeech")
public class AirlabSpeechPlugin extends Plugin {

    private TextToSpeech tts;
    private boolean ready = false;
    private boolean failed = false;
    /** Calls that arrived before the engine finished starting. */
    private final List<Runnable> waiting = new ArrayList<>();
    /** The call to resolve when each line's last chunk ends. */
    private final Map<String, PluginCall> lines = new HashMap<>();

    @Override
    public void load() {
        tts = new TextToSpeech(getContext(), status -> {
            List<Runnable> run;
            synchronized (this) {
                ready = status == TextToSpeech.SUCCESS;
                failed = !ready;
                run = new ArrayList<>(waiting);
                waiting.clear();
            }
            for (Runnable r : run) r.run();
        });
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String id) {}

            @Override
            public void onDone(String id) {
                PluginCall call = take(id);
                if (call != null) call.resolve();
            }

            @Override
            public void onStop(String id, boolean interrupted) {
                // Cut short by stop() or by a newer line: that is not a failure.
                PluginCall call = take(id);
                if (call != null) call.resolve();
            }

            @Override
            @SuppressWarnings("deprecation")
            public void onError(String id) {
                PluginCall call = take(id);
                if (call != null) call.reject("Speech failed");
            }

            @Override
            public void onError(String id, int errorCode) {
                PluginCall call = take(id);
                if (call != null) call.reject("Speech failed", String.valueOf(errorCode));
            }
        });
    }

    private synchronized PluginCall take(String id) {
        return lines.remove(id);
    }

    /** Runs now if the engine is up, later if it is still starting, never if it failed. */
    private void whenReady(PluginCall call, Runnable action) {
        synchronized (this) {
            if (!ready && !failed) {
                waiting.add(() -> whenReady(call, action));
                return;
            }
        }
        if (failed) {
            call.reject("No speech engine on this phone");
            return;
        }
        action.run();
    }

    private static boolean usable(Voice v) {
        Set<String> features = v.getFeatures();
        boolean notInstalled = features != null && features.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED);
        return !notInstalled;
    }

    @PluginMethod
    public void voices(PluginCall call) {
        whenReady(call, () -> {
            JSArray list = new JSArray();
            Set<Voice> all = tts.getVoices();
            if (all != null) {
                for (Voice v : all) {
                    if (!usable(v)) continue;
                    JSObject item = new JSObject();
                    item.put("name", v.getName());
                    item.put("lang", v.getLocale().toLanguageTag());
                    item.put("local", !v.isNetworkConnectionRequired());
                    list.put(item);
                }
            }
            JSObject out = new JSObject();
            out.put("voices", list);
            call.resolve(out);
        });
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "");
        String name = call.getString("voice", "");
        float rate = call.getFloat("rate", 1f);
        float pitch = call.getFloat("pitch", 1f);
        whenReady(call, () -> {
            Voice chosen = null;
            Set<Voice> all = tts.getVoices();
            if (all != null) {
                for (Voice v : all) {
                    if (v.getName().equals(name)) chosen = v;
                }
            }
            if (chosen == null || chosen.isNetworkConnectionRequired() || !usable(chosen)) {
                call.reject("Voice not on this phone");
                return;
            }
            stopAll();
            tts.setVoice(chosen);
            tts.setSpeechRate(rate);
            tts.setPitch(pitch);

            // The engine takes a limited length per line: long text goes in chunks, and the call ends with the last.
            int max = Math.max(200, TextToSpeech.getMaxSpeechInputLength() - 10);
            List<String> chunks = new ArrayList<>();
            for (int i = 0; i < text.length(); i += max) chunks.add(text.substring(i, Math.min(text.length(), i + max)));
            if (chunks.isEmpty()) {
                call.resolve();
                return;
            }
            Bundle params = new Bundle();
            // Never fall back to a network voice.
            params.putString(TextToSpeech.Engine.KEY_FEATURE_NETWORK_SYNTHESIS, "false");
            for (int i = 0; i < chunks.size(); i++) {
                String id = UUID.randomUUID().toString();
                boolean last = i == chunks.size() - 1;
                if (last) {
                    synchronized (this) {
                        lines.put(id, call);
                    }
                }
                int queued = tts.speak(chunks.get(i), i == 0 ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, params, id);
                if (queued != TextToSpeech.SUCCESS) {
                    if (last) take(id);
                    call.reject("Speech failed");
                    return;
                }
            }
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (tts != null) tts.stop();
        stopAll();
        call.resolve();
    }

    /** Ends every line still waiting, as stopped, not failed. */
    private void stopAll() {
        List<PluginCall> open;
        synchronized (this) {
            open = new ArrayList<>(lines.values());
            lines.clear();
        }
        for (PluginCall c : open) c.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
        super.handleOnDestroy();
    }
}
