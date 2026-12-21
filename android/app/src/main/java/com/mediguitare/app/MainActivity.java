package com.mediguitare.app;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(MediPlugin.class);   // 14/12 : note, place, son, écouteurs (MediPlugin.java)
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // 21/12 : le bouton retour passe d'abord par l'appli (gmBack, 39-999996-retour.js) : fermer une fenêtre,
        // revenir à l'écran d'avant ; il ne quitte l'appli que depuis Mes fiches.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                final OnBackPressedCallback self = this;
                final WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                if (wv == null) { quitter(self); return; }
                final boolean peut = wv.canGoBack();
                wv.evaluateJavascript("(function(){try{return typeof gmBack==='function'?gmBack(" + peut + "):null}catch(e){return null}})()", r -> {
                    if ("true".equals(r)) return;
                    if ("null".equals(r) && peut) { wv.goBack(); return; }
                    quitter(self);
                });
            }
        });
    }

    private void quitter(OnBackPressedCallback cb) {
        cb.setEnabled(false);
        getOnBackPressedDispatcher().onBackPressed();   // le comportement normal d'Android (l'appli passe derrière)
        cb.setEnabled(true);
    }
}
