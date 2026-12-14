package com.mediguitare.app;

import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.database.ContentObserver;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.StatFs;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewInfo;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;

/**
 * 14/12 : ce que le navigateur ne sait pas faire, pour Médi (docs/AVANT-AAB.md, points 2, 4, 5, 6).
 *  - noter()      : la fenêtre de note du Play Store (N1), rien autour.
 *  - store()      : la page de l'appli sur le store (N3, ligne « Noter l'appli » des réglages).
 *  - place()      : la place libre sur le téléphone, en octets.
 *  - son()        : le volume des médias et le mode silencieux ; événement « son » quand ça change.
 *  - événement « ecouteurs » : les écouteurs viennent de se débrancher (le son allait partir dans le haut-parleur).
 */
@CapacitorPlugin(name = "Medi")
public class MediPlugin extends Plugin {

    private AudioManager am;
    private ContentObserver volObs;
    private BroadcastReceiver noisy, ringer;

    @Override
    public void load() {
        Context c = getContext();
        am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        volObs = new ContentObserver(new Handler(Looper.getMainLooper())) {
            @Override
            public void onChange(boolean selfChange) { notifyListeners("son", etatSon()); }
        };
        c.getContentResolver().registerContentObserver(Settings.System.CONTENT_URI, true, volObs);
        noisy = new BroadcastReceiver() {
            @Override
            public void onReceive(Context ctx, Intent i) { notifyListeners("ecouteurs", new JSObject()); }
        };
        ringer = new BroadcastReceiver() {
            @Override
            public void onReceive(Context ctx, Intent i) { notifyListeners("son", etatSon()); }
        };
        recevoir(noisy, AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        recevoir(ringer, AudioManager.RINGER_MODE_CHANGED_ACTION);
    }

    private void recevoir(BroadcastReceiver r, String action) {
        IntentFilter f = new IntentFilter(action);
        if (Build.VERSION.SDK_INT >= 33) getContext().registerReceiver(r, f, Context.RECEIVER_NOT_EXPORTED);
        else getContext().registerReceiver(r, f);
    }

    @Override
    protected void handleOnDestroy() {
        Context c = getContext();
        try { c.getContentResolver().unregisterContentObserver(volObs); } catch (Exception e) {}
        try { c.unregisterReceiver(noisy); } catch (Exception e) {}
        try { c.unregisterReceiver(ringer); } catch (Exception e) {}
    }

    private JSObject etatSon() {
        JSObject o = new JSObject();
        o.put("media", am.getStreamVolume(AudioManager.STREAM_MUSIC));
        o.put("max", am.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        o.put("silence", am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL);
        return o;
    }

    @PluginMethod
    public void son(PluginCall call) { call.resolve(etatSon()); }

    @PluginMethod
    public void place(PluginCall call) {
        JSObject o = new JSObject();
        try { o.put("libre", new StatFs(getContext().getFilesDir().getPath()).getAvailableBytes()); }
        catch (Exception e) { o.put("libre", -1); }
        call.resolve(o);
    }

    @PluginMethod
    public void noter(PluginCall call) {
        ReviewManager m = ReviewManagerFactory.create(getContext());
        m.requestReviewFlow().addOnCompleteListener(t -> {
            if (!t.isSuccessful() || getActivity() == null) { call.resolve(); return; }
            ReviewInfo info = t.getResult();
            m.launchReviewFlow(getActivity(), info).addOnCompleteListener(x -> call.resolve());
        });
    }

    @PluginMethod
    public void store(PluginCall call) {
        String id = getContext().getPackageName();
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + id));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (ActivityNotFoundException e) {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + id));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        }
        call.resolve();
    }
}
