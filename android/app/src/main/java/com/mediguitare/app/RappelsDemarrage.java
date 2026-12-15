package com.mediguitare.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** 15/12 : le téléphone redémarre ou l'appli se met à jour → les alarmes sont perdues : on repose le prochain rappel. */
public class RappelsDemarrage extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) Rappels.prochain(c);
    }
}
