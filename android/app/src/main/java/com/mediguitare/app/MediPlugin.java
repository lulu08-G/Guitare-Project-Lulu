package com.mediguitare.app;

import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.database.ContentObserver;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import com.getcapacitor.JSArray;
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
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.getcapacitor.PermissionState;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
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
 *  - sortie()     : le son part-il dans des écouteurs sans fil ? ; événement « sortie » quand ça change (Tape avec moi).
 *  - vibre({m})   : la vibration du téléphone (petits tocs nets pour les motifs courts, sinon le motif tel quel).
 *  - google({client, nonce}) : 15/12, la fenêtre de connexion Google du téléphone ; rend {idToken} pour Supabase.
 *                   client = l'identifiant client « web » de Google (lu dans la table Supabase reglages_publics).
 *  - 15/12, les rappels (Rappels.java) : notifEtat() / notifDemander() → {etat: oui | non1 | non2 | demander} ;
 *                   rappels({on, jours, min, titre, texte, fiche}) pose le prochain ; rappelVu() = l'appli est ouverte
 *                   aujourd'hui (rend {tais, fiche} : Médi s'était tu ? ouverte depuis une notification ?) ;
 *                   événement « rappel » {fiche} quand on touche une notification, l'appli déjà ouverte.
 *  - 16/12, partager vers Médi : partage() rend ce qui a été partagé à l'ouverture {url, text, title, file, type} ;
 *                   événement « partage » quand ça arrive l'appli déjà ouverte. Un fichier est copié dans le cache.
 *  - 16/12, lien({u}) : suit un lien court (instagram.com/share/…) depuis le téléphone (Instagram refuse nos serveurs)
 *                   et rend {url, titre} : le vrai lien et la légende de la vidéo, si Instagram la donne.
 */
@CapacitorPlugin(name = "Medi", permissions = { @Permission(alias = "notif", strings = { "android.permission.POST_NOTIFICATIONS" }) })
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
        devCb = new AudioDeviceCallback() {
            @Override
            public void onAudioDevicesAdded(AudioDeviceInfo[] d) { notifyListeners("sortie", etatSortie()); }
            @Override
            public void onAudioDevicesRemoved(AudioDeviceInfo[] d) { notifyListeners("sortie", etatSortie()); }
        };
        am.registerAudioDeviceCallback(devCb, new Handler(Looper.getMainLooper()));
    }

    private AudioDeviceCallback devCb;

    private JSObject etatSortie() {
        boolean bt = false;
        for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) {
            int t = d.getType();
            if (t == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || t == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                || (Build.VERSION.SDK_INT >= 31 && (t == AudioDeviceInfo.TYPE_BLE_HEADSET || t == AudioDeviceInfo.TYPE_BLE_SPEAKER))) bt = true;
        }
        JSObject o = new JSObject();
        o.put("bt", bt);
        return o;
    }

    @PluginMethod
    public void sortie(PluginCall call) { call.resolve(etatSortie()); }

    @PluginMethod
    public void vibre(PluginCall call) {
        try {
            JSArray a = call.getArray("m");
            long[] m = new long[a == null ? 0 : a.length()];
            for (int i = 0; i < m.length; i++) m[i] = a.getLong(i);
            if (m.length == 0) { call.resolve(); return; }
            Vibrator v;
            if (Build.VERSION.SDK_INT >= 31) v = ((VibratorManager) getContext().getSystemService(Context.VIBRATOR_MANAGER_SERVICE)).getDefaultVibrator();
            else v = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) { call.resolve(); return; }
            if (m.length == 1 && m[0] <= 45 && Build.VERSION.SDK_INT >= 29)
                v.vibrate(VibrationEffect.createPredefined(m[0] <= 25 ? VibrationEffect.EFFECT_TICK : VibrationEffect.EFFECT_CLICK));
            else if (m.length == 1) v.vibrate(VibrationEffect.createOneShot(m[0], VibrationEffect.DEFAULT_AMPLITUDE));
            else {
                long[] w = new long[m.length + 1];   // Android commence par une pause
                w[0] = 0; System.arraycopy(m, 0, w, 1, m.length);
                v.vibrate(VibrationEffect.createWaveform(w, -1));
            }
        } catch (Exception e) {}
        call.resolve();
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
        try { am.unregisterAudioDeviceCallback(devCb); } catch (Exception e) {}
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

    @PluginMethod
    public void google(PluginCall call) {
        String cid = call.getString("client", "");
        if (cid == null || cid.isEmpty() || getActivity() == null) { call.reject("pas_pret", "pas_pret"); return; }
        GetSignInWithGoogleOption opt = new GetSignInWithGoogleOption.Builder(cid).setNonce(call.getString("nonce", "")).build();
        GetCredentialRequest req = new GetCredentialRequest.Builder().addCredentialOption(opt).build();
        CredentialManager.create(getContext()).getCredentialAsync(getActivity(), req, null, ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                @Override
                public void onResult(GetCredentialResponse r) {
                    Credential c = r.getCredential();
                    if (c instanceof CustomCredential && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) {
                        try {
                            JSObject o = new JSObject();
                            o.put("idToken", GoogleIdTokenCredential.createFrom(c.getData()).getIdToken());
                            call.resolve(o);
                        } catch (Exception e) { call.reject("erreur", "erreur"); }
                    } else call.reject("erreur", "type");
                }
                @Override
                public void onError(GetCredentialException e) {
                    if (e instanceof GetCredentialCancellationException) call.reject("annule", "annule");
                    else call.reject("erreur", e.getClass().getSimpleName());
                }
            });
    }

    /* ── 15/12 : les rappels ── */
    private String etatNotif() {
        if (!NotificationManagerCompat.from(getContext()).areNotificationsEnabled() && Build.VERSION.SDK_INT < 33) return "non2";
        if (Build.VERSION.SDK_INT < 33) return "oui";
        PermissionState e = getPermissionState("notif");
        if (e == PermissionState.GRANTED) return "oui";
        if (e == PermissionState.PROMPT_WITH_RATIONALE) return "non1";
        if (e == PermissionState.DENIED) return "non2";
        return "demander";
    }
    private JSObject etatObj() { JSObject o = new JSObject(); o.put("etat", etatNotif()); return o; }

    @PluginMethod
    public void notifEtat(PluginCall call) { call.resolve(etatObj()); }

    @PluginMethod
    public void notifDemander(PluginCall call) {
        if (Build.VERSION.SDK_INT < 33 || getPermissionState("notif") == PermissionState.GRANTED) { call.resolve(etatObj()); return; }
        requestPermissionForAlias("notif", call, "notifRendu");
    }

    @PermissionCallback
    private void notifRendu(PluginCall call) { call.resolve(etatObj()); }

    @PluginMethod
    public void rappels(PluginCall call) {
        SharedPreferences.Editor e = Rappels.p(getContext()).edit();
        e.putBoolean("on", Boolean.TRUE.equals(call.getBoolean("on", false)));
        e.putInt("jours", call.getInt("jours", 0));
        e.putInt("min", call.getInt("min", 19 * 60));
        e.putString("titre", call.getString("titre", ""));
        e.putString("texte", call.getString("texte", ""));
        e.putString("fiche", call.getString("fiche", ""));
        if (!Boolean.TRUE.equals(call.getBoolean("on", false))) e.putInt("ign", 0).putBoolean("tais", false);
        e.apply();
        Rappels.prochain(getContext());
        call.resolve();
    }

    private String tape = null;   // la fiche d'une notification touchée, pas encore lue par l'appli

    private JSObject recu = null;   // un partage pas encore lu par l'appli

    private void lirePartage(Intent i) {
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction()) || i.getBooleanExtra("medi_lu", false)) return;
        i.putExtra("medi_lu", true);
        JSObject o = new JSObject();
        String t = i.getStringExtra(Intent.EXTRA_TEXT), ti = i.getStringExtra(Intent.EXTRA_SUBJECT);
        o.put("text", t == null ? "" : t);
        o.put("title", ti == null ? "" : ti);
        o.put("url", "");
        try {
            Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM);
            String ty = i.getType();
            if (u != null && ty != null && (ty.startsWith("video/") || ty.startsWith("audio/"))) {
                String nom = "partage";
                try (Cursor c = getContext().getContentResolver().query(u, null, null, null, null)) {
                    if (c != null && c.moveToFirst()) { int k = c.getColumnIndex(OpenableColumns.DISPLAY_NAME); if (k >= 0) nom = c.getString(k); }
                } catch (Exception e) {}
                File d = new File(getContext().getCacheDir(), "partage"); d.mkdirs();
                File[] vieux = d.listFiles(); if (vieux != null) for (File v : vieux) v.delete();
                File out = new File(d, System.currentTimeMillis() + "-" + nom.replaceAll("[^\\w.-]", "_"));
                try (InputStream in = getContext().getContentResolver().openInputStream(u); FileOutputStream fo = new FileOutputStream(out)) {
                    byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) fo.write(b, 0, n);
                }
                o.put("file", "file://" + out.getAbsolutePath());
                o.put("type", ty);
                o.put("name", nom);
            }
        } catch (Exception e) {}
        recu = o;
    }

    @PluginMethod
    public void partage(PluginCall call) {
        if (getActivity() != null) lirePartage(getActivity().getIntent());
        JSObject o = recu == null ? new JSObject() : recu;
        recu = null;
        call.resolve(o);
    }

    private static String lire(HttpURLConnection c) throws Exception {
        try (InputStream in = c.getInputStream()) {
            ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] t = new byte[16384]; int n;
            while ((n = in.read(t)) > 0 && b.size() < 600000) b.write(t, 0, n);
            return b.toString("UTF-8");
        }
    }

    private static String suivre(String u, String ua) throws Exception {
        for (int k = 0; k < 6; k++) {
            HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
            c.setInstanceFollowRedirects(false); c.setConnectTimeout(8000); c.setReadTimeout(8000);
            c.setRequestProperty("User-Agent", ua);
            int r = c.getResponseCode();
            String loc = c.getHeaderField("Location");
            c.disconnect();
            if (r >= 300 && r < 400 && loc != null) { u = new URL(new URL(u), loc).toString(); continue; }
            return u;
        }
        return u;
    }

    private static String meta(String html, String p) {
        Matcher m = Pattern.compile("<meta[^>]+property=\"" + p + "\"[^>]+content=\"([^\"]*)\"", Pattern.CASE_INSENSITIVE).matcher(html);
        if (!m.find()) m = Pattern.compile("<meta[^>]+content=\"([^\"]*)\"[^>]+property=\"" + p + "\"", Pattern.CASE_INSENSITIVE).matcher(html);
        return m.find(0) ? m.group(1) : "";
    }

    @PluginMethod
    public void lien(PluginCall call) {
        String u0 = call.getString("u", "");
        if (!u0.startsWith("https://")) { call.resolve(new JSObject()); return; }
        new Thread(() -> {
            JSObject o = new JSObject();
            try {
                String u = suivre(u0, "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36");
                o.put("url", u);
                // la légende : Instagram la donne aux robots des aperçus de liens (balises og:)
                HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
                c.setConnectTimeout(8000); c.setReadTimeout(8000);
                c.setRequestProperty("User-Agent", "facebookexternalhit/1.1");
                String h = lire(c); c.disconnect();
                String t = meta(h, "og:title"), d = meta(h, "og:description");
                if (u.contains("/share/")) { String cu = meta(h, "og:url"); if (cu.contains("instagram.com/")) o.put("url", cu); }
                o.put("titre", android.text.Html.fromHtml(!d.isEmpty() ? d : t, android.text.Html.FROM_HTML_MODE_LEGACY).toString());
            } catch (Exception e) {}
            call.resolve(o);
        }).start();
    }

    private void lireIntent(Intent i) {
        if (i == null || !i.hasExtra("rappel")) return;
        tape = i.getStringExtra("rappel");
        i.removeExtra("rappel");
    }

    @Override
    protected void handleOnNewIntent(Intent i) {
        super.handleOnNewIntent(i);
        lireIntent(i);
        lirePartage(i);
        if (recu != null) { JSObject o = recu; recu = null; notifyListeners("partage", o); }
        if (tape != null) { JSObject o = new JSObject(); o.put("fiche", tape); tape = null; notifyListeners("rappel", o); }
    }

    @PluginMethod
    public void rappelVu(PluginCall call) {
        if (getActivity() != null) lireIntent(getActivity().getIntent());
        SharedPreferences s = Rappels.p(getContext());
        JSObject o = new JSObject();
        o.put("tais", s.getBoolean("tais", false));
        o.put("on", s.getBoolean("on", false));
        if (tape != null) { o.put("fiche", tape); tape = null; }
        s.edit().putString("vu", Rappels.jour()).putInt("ign", 0).putBoolean("tais", false).apply();
        call.resolve(o);
    }
}
