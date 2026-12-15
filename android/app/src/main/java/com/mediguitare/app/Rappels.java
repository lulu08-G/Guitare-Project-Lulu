package com.mediguitare.app;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

/**
 * 15/12 : les rappels de Médi (maquette « Ce qui manquait », RP1-RP7). Notifications locales, sans serveur ni compte.
 *  - Un seul par jour, seulement les jours choisis, « vers » l'heure choisie (Android le livre dans l'heure qui suit :
 *    pas d'alarme exacte, réservée aux réveils).
 *  - Rien si l'appli a déjà été ouverte ce jour-là (« vu »).
 *  - Après 3 rappels de suite sans ouverture, Médi se tait (« tais ») ; l'appli lui demande une fois s'il continue.
 *  - Toucher la notification ouvre l'appli sur la fiche (extra « rappel »).
 * Réglages rangés dans les SharedPreferences « medi_rappels » ; l'appli les écrit par MediPlugin.rappels().
 */
public class Rappels extends BroadcastReceiver {

    static final String PREFS = "medi_rappels", ACTION = "com.mediguitare.app.RAPPEL", CANAL = "rappels";

    static SharedPreferences p(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }
    static String jour() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }

    private static PendingIntent alarme(Context c) {
        Intent i = new Intent(c, Rappels.class).setAction(ACTION);
        return PendingIntent.getBroadcast(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Pose le prochain rappel (ou les retire tous si les rappels sont éteints). */
    static void prochain(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        am.cancel(alarme(c));
        SharedPreferences s = p(c);
        int jours = s.getInt("jours", 0), min = s.getInt("min", 19 * 60);
        if (!s.getBoolean("on", false) || jours == 0) return;
        Calendar now = Calendar.getInstance();
        for (int d = 0; d <= 7; d++) {
            Calendar k = Calendar.getInstance();
            k.add(Calendar.DAY_OF_YEAR, d);
            k.set(Calendar.HOUR_OF_DAY, min / 60);
            k.set(Calendar.MINUTE, min % 60);
            k.set(Calendar.SECOND, 0);
            k.set(Calendar.MILLISECOND, 0);
            int lun0 = (k.get(Calendar.DAY_OF_WEEK) + 5) % 7;   // 0 = lundi … 6 = dimanche
            if ((jours & (1 << lun0)) != 0 && k.after(now)) {
                am.setWindow(AlarmManager.RTC_WAKEUP, k.getTimeInMillis(), 60L * 60 * 1000, alarme(c));
                return;
            }
        }
    }

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (ACTION.equals(a)) {
            SharedPreferences s = p(c);
            if (s.getBoolean("on", false) && !s.getBoolean("tais", false) && !jour().equals(s.getString("vu", ""))) {
                if (montrer(c, s)) {
                    int n = s.getInt("ign", 0) + 1;
                    s.edit().putInt("ign", n).putBoolean("tais", n >= 3).apply();
                }
            }
        }
        prochain(c);   // aussi après un redémarrage du téléphone ou une mise à jour de l'appli
    }

    private static boolean montrer(Context c, SharedPreferences s) {
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        if (!nm.areNotificationsEnabled()) return false;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager m = c.getSystemService(NotificationManager.class);
            if (m != null) m.createNotificationChannel(new NotificationChannel(CANAL, "Rappels", NotificationManager.IMPORTANCE_DEFAULT));
        }
        Intent ouvrir = new Intent(c, MainActivity.class).putExtra("rappel", s.getString("fiche", "")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, 2, ouvrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CANAL)
            .setSmallIcon(R.drawable.ic_notif)
            .setColor(0xFFFF8A2A)
            .setContentTitle(s.getString("titre", "Deux minutes de guitare ?"))
            .setContentText(s.getString("texte", "Ton carnet est prêt, guitare en main."))
            .setContentIntent(pi)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT);
        try { nm.notify(7, b.build()); return true; } catch (SecurityException e) { return false; }
    }
}
