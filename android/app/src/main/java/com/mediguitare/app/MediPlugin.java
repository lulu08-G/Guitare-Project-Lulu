package com.mediguitare.app;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.util.Base64;
import android.webkit.MimeTypeMap;
import androidx.core.content.FileProvider;
import androidx.core.content.pm.ShortcutInfoCompat;
import androidx.core.content.pm.ShortcutManagerCompat;
import androidx.core.graphics.drawable.IconCompat;
import java.util.Collections;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ActivityInfo;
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
import java.io.ByteArrayOutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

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
 *  - 15/12, ce que le navigateur de l'appli ne sait pas faire (pas de menu Partager, pas d'impression, pas de téléchargement) :
 *                   partage() rend ce qu'une autre appli vient d'envoyer par Partager › Médi : {text, title, path, type}
 *                   (path = la vidéo ou le son, copié dans le cache) ; événement « partage » si l'appli était déjà ouverte ;
 *                   fichier({nom, b64, debut}) écrit un fichier à envoyer, morceau par morceau, puis envoyer({nom, type, titre})
 *                   ouvre le menu Partager du téléphone ; imprimer({nom}) ouvre l'impression (PDF) de la page.
 *  - 22/12 : ami() rend {ami} quand l'appli s'ouvre par medi://ami/<pseudo> ; événement « ami » si elle était déjà ouverte ;
 *                   tourne({libre}) laisse l'écran se coucher (filmer, vidéo en plein écran), sinon l'appli reste debout ;
 *                   reglages() ouvre les réglages de l'appli dans le téléphone (micro ou caméra refusés).
 */
@CapacitorPlugin(name = "Medi", permissions = { @Permission(alias = "notif", strings = { "android.permission.POST_NOTIFICATIONS" }) })
public class MediPlugin extends Plugin {

    private AudioManager am;
    private ContentObserver volObs;
    private BroadcastReceiver noisy, ringer;

    @Override
    public void load() {
        Context c = getContext();
        raccourci();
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
        if (recu != null) notifyListeners("partage", new JSObject());
        lireAmi(i);
        if (ami != null) notifyListeners("ami", new JSObject());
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

    /* ── 15/12 : Partager › Médi, le menu Partager du téléphone, l'impression ── */
    private Intent recu = null;   // ce qu'une autre appli vient d'envoyer, pas encore lu par l'appli

    // 17/12 : le raccourci « Mes fiches », pour qu'Android propose Médi dans la première rangée du menu Partager.
    // Rien à demander à la personne ; c'est Android qui choisit l'ordre (une appli dont on se sert remonte).
    private void raccourci() {
        try {
            Context c = getContext();
            ShortcutInfoCompat sc = new ShortcutInfoCompat.Builder(c, "fiches")
                .setShortLabel("Mes fiches")
                .setLongLived(true)
                .setIcon(IconCompat.createWithResource(c, R.mipmap.ic_launcher))
                .setIntent(new Intent(Intent.ACTION_MAIN).setClass(c, MainActivity.class))
                .setCategories(Collections.singleton("com.mediguitare.app.category.PARTAGE"))
                .build();
            ShortcutManagerCompat.pushDynamicShortcut(c, sc);
        } catch (Exception e) {}
    }

    /* ── 22/12 : l'ami derrière un lien medi://ami/<pseudo>, l'orientation, les réglages de l'appli ── */
    private String ami = null;   // pas encore lu par l'appli

    private void lireAmi(Intent i) {
        Uri u = i != null && Intent.ACTION_VIEW.equals(i.getAction()) ? i.getData() : null;
        if (u == null || !"medi".equals(u.getScheme()) || !"ami".equals(u.getHost())) return;
        ami = u.getLastPathSegment();
        i.setAction(Intent.ACTION_MAIN);   // lu une seule fois
        i.setData(null);
    }

    @PluginMethod
    public void ami(PluginCall call) {
        if (getActivity() != null) lireAmi(getActivity().getIntent());
        JSObject o = new JSObject();
        if (ami != null) { o.put("ami", ami); ami = null; }
        call.resolve(o);
    }

    @PluginMethod
    public void tourne(PluginCall call) {
        final boolean libre = Boolean.TRUE.equals(call.getBoolean("libre", false));
        if (getActivity() != null) getActivity().runOnUiThread(() -> getActivity().setRequestedOrientation(
            libre ? ActivityInfo.SCREEN_ORIENTATION_USER : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
        call.resolve();
    }

    @PluginMethod
    public void reglages(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getContext().getPackageName(), null));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) { call.reject("reglages"); }
    }

    private void lirePartage(Intent i) {
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction())) return;
        raccourci();   // un partage reçu : le raccourci remonte dans le menu
        recu = new Intent(i);
        i.setAction(Intent.ACTION_MAIN);   // lu une seule fois
    }

    private static void vider(File d) {
        File[] l = d.listFiles();
        if (l != null) for (File f : l) f.delete();
    }

    @PluginMethod
    public void partage(PluginCall call) {
        if (getActivity() != null) lirePartage(getActivity().getIntent());
        JSObject o = new JSObject();
        Intent i = recu;
        recu = null;
        if (i == null) { call.resolve(o); return; }
        CharSequence t = i.getCharSequenceExtra(Intent.EXTRA_TEXT);
        String s = i.getStringExtra(Intent.EXTRA_SUBJECT);
        if (t != null) o.put("text", t.toString());
        if (s != null) o.put("title", s);
        Uri u = null;
        try { u = (Uri) i.getParcelableExtra(Intent.EXTRA_STREAM); } catch (Exception e) {}
        if (u != null) {
            try {
                String type = i.getType();
                if (type == null || type.endsWith("/*")) { String t2 = getContext().getContentResolver().getType(u); if (t2 != null) type = t2; }
                String ext = type == null ? null : MimeTypeMap.getSingleton().getExtensionFromMimeType(type);
                File d = new File(getContext().getCacheDir(), "partage");
                vider(d);
                d.mkdirs();
                File f = new File(d, "recu-" + System.currentTimeMillis() + (ext != null ? "." + ext : ""));
                try (InputStream in = getContext().getContentResolver().openInputStream(u); OutputStream out = new FileOutputStream(f)) {
                    byte[] b = new byte[65536];
                    int n;
                    while ((n = in.read(b)) > 0) out.write(b, 0, n);
                }
                o.put("path", f.getAbsolutePath());
                o.put("type", type == null ? "" : type);
            } catch (Exception e) { o.put("err", "fichier"); }
        }
        call.resolve(o);
    }

    private static String nomSur(String n) { return (n == null || n.isEmpty() ? "medi" : n).replaceAll("[^A-Za-z0-9._-]", "_"); }

    @PluginMethod
    public void fichier(PluginCall call) {
        try {
            File d = new File(getContext().getCacheDir(), "envoi");
            if (Boolean.TRUE.equals(call.getBoolean("debut", false))) { vider(d); d.mkdirs(); }
            File f = new File(d, nomSur(call.getString("nom", "")));
            try (OutputStream out = new FileOutputStream(f, true)) { out.write(Base64.decode(call.getString("b64", ""), Base64.DEFAULT)); }
            call.resolve();
        } catch (Exception e) { call.reject("fichier"); }
    }

    @PluginMethod
    public void envoyer(PluginCall call) {
        try {
            File f = new File(new File(getContext().getCacheDir(), "envoi"), nomSur(call.getString("nom", "")));
            Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent s = new Intent(Intent.ACTION_SEND);
            s.setType(call.getString("type", "application/octet-stream"));
            s.putExtra(Intent.EXTRA_STREAM, u);
            String titre = call.getString("titre", "");
            if (titre != null && !titre.isEmpty()) s.putExtra(Intent.EXTRA_SUBJECT, titre);
            s.setClipData(ClipData.newRawUri("", u));
            s.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(s, null));
            call.resolve();
        } catch (Exception e) { call.reject("envoyer"); }
    }

    @PluginMethod
    public void imprimer(PluginCall call) {
        final String nom = call.getString("nom", "Médi");
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager pm = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                pm.print(nom, getBridge().getWebView().createPrintDocumentAdapter(nom), new PrintAttributes.Builder().build());
                call.resolve();
            } catch (Exception e) { call.reject("imprimer"); }
        });
    }

    /* 16/12 : lien({u}) suit un lien court (instagram.com/share/…) depuis le téléphone (Instagram refuse nos serveurs)
       et rend {url, titre} : le vrai lien et la légende de la vidéo, si Instagram la donne. */
    private static String lireTexte(HttpURLConnection c) throws Exception {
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
        if (m.find()) return m.group(1);
        m = Pattern.compile("<meta[^>]+content=\"([^\"]*)\"[^>]+property=\"" + p + "\"", Pattern.CASE_INSENSITIVE).matcher(html);
        return m.find() ? m.group(1) : "";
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
                HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();   // la légende : donnée aux robots des aperçus de liens
                c.setConnectTimeout(8000); c.setReadTimeout(8000);
                c.setRequestProperty("User-Agent", "facebookexternalhit/1.1");
                String h = lireTexte(c); c.disconnect();
                if (u.contains("/share/")) { String cu = meta(h, "og:url"); if (cu.contains("instagram.com/")) o.put("url", cu); }
                String t = meta(h, "og:title"), d = meta(h, "og:description");
                o.put("titre", android.text.Html.fromHtml(!d.isEmpty() ? d : t, android.text.Html.FROM_HTML_MODE_LEGACY).toString());
            } catch (Exception e) {}
            call.resolve(o);
        }).start();
    }
}
