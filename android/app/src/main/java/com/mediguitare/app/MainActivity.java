package com.mediguitare.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(MediPlugin.class);   // 14/12 : note, place, son, écouteurs (MediPlugin.java)
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
