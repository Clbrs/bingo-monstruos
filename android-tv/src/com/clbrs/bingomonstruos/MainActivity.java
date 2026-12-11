package com.clbrs.bingomonstruos;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * Envoltorio de Android TV para el Bingo de monstruos: abre la web publicada en pantalla completa
 * en modo tele (?tv=1, se juega con el mando) y no deja navegar a ningún otro sitio.
 * Lo único que añade a la web es mantener la pantalla encendida durante la partida.
 */
public class MainActivity extends Activity {

    private static final String RUTA = "/bingo-monstruos/";
    private static final String INICIO = "https://clbrs.github.io" + RUTA + "?tv=1";

    private WebView web;

    @Override
    protected void onCreate(Bundle guardado) {
        super.onCreate(guardado);
        getWindow().getDecorView().setBackgroundColor(Color.rgb(0x3A, 0x31, 0x66));

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x3A, 0x31, 0x66));
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);             // la partida se guarda en el propio WebView
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSafeBrowsingEnabled(true);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !permitida(r.getUrl());   // true = bloqueada
            }
            // Errores de certificado: se deja el comportamiento por defecto (cancelar).
        });
        web.addJavascriptInterface(new Puente(), "TeleTV");

        setContentView(web);
        pantallaCompleta();

        if (guardado != null) web.restoreState(guardado);
        if (guardado == null || web.getUrl() == null) web.loadUrl(INICIO);
        web.requestFocus();
    }

    /** Solo la propia app publicada, por https. */
    private static boolean permitida(Uri u) {
        return u != null
                && "https".equals(u.getScheme())
                && "clbrs.github.io".equals(u.getHost())
                && u.getPort() == -1
                && u.getPath() != null
                && u.getPath().startsWith(RUTA);
    }

    private void pantallaCompleta() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override
    public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) pantallaCompleta();
    }

    /** «Atrás» sale de la app (la web puede quedárselo devolviendo true en atrasTV). */
    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) {
            if (e.getAction() == KeyEvent.ACTION_UP) {
                web.evaluateJavascript("window.atrasTV ? atrasTV() === true : false", r -> {
                    if (!"true".equals(r)) finish();
                });
            }
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        web.saveState(b);
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onPause() {
        web.onPause();
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        web.removeJavascriptInterface("TeleTV");
        web.destroy();
        super.onDestroy();
    }

    /** Lo único que ve la web de Android: encender o apagar el «no apagar pantalla». */
    private final class Puente {
        @JavascriptInterface
        public void pantallaEncendida(final boolean si) {
            runOnUiThread(() -> {
                if (si) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }
}
