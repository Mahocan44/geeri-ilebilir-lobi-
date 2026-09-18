package com.erisilebilir.lobi;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import android.view.View;
import android.view.accessibility.AccessibilityManager;
import android.content.Context;
import com.getcapacitor.BridgeActivity;
import java.util.Locale;

public class MainActivity extends BridgeActivity {
    private static final int AUDIO_PERMISSION_REQUEST_CODE = 2001;
    private TextToSpeech textToSpeech;
    private boolean isTtsReady = false;
    private WebView appWebView = null;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Initialize Android Native TextToSpeech for screen reading in Turkish
        initNativeTTS();

        // Android runtime audio permissions request
        requestAudioPermissions();

        // Configure WebView for WebRTC audio playback, popups & Native TTS JS Interface
        if (getBridge() != null && getBridge().getWebView() != null) {
            appWebView = getBridge().getWebView();
            appWebView.getSettings().setMediaPlaybackRequiresUserGesture(false);
            appWebView.getSettings().setJavaScriptEnabled(true);
            appWebView.getSettings().setDomStorageEnabled(true);
            appWebView.getSettings().setDatabaseEnabled(true);
            appWebView.getSettings().setJavaScriptCanOpenWindowsAutomatically(true);
            appWebView.getSettings().setSupportMultipleWindows(true);

            // Enable third party cookies for Firebase & OAuth state consistency
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                android.webkit.CookieManager.getInstance().setAcceptThirdPartyCookies(appWebView, true);
            }

            appWebView.setWebChromeClient(new android.webkit.WebChromeClient() {
                @Override
                public void onPermissionRequest(final android.webkit.PermissionRequest request) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                        runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                request.grant(request.getResources());
                            }
                        });
                    }
                }

                @Override
                public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, android.os.Message resultMsg) {
                    WebView.HitTestResult result = view.getHitTestResult();
                    String data = result.getExtra();
                    if (data != null && (data.startsWith("http://") || data.startsWith("https://"))) {
                        android.content.Intent browserIntent = new android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(data));
                        view.getContext().startActivity(browserIntent);
                        return true;
                    }
                    return super.onCreateWindow(view, isDialog, isUserGesture, resultMsg);
                }
            });
            appWebView.addJavascriptInterface(new NativeTTSInterface(), "AndroidTTS");
        }
    }

    private void initNativeTTS() {
        try {
            textToSpeech = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
                @Override
                public void onInit(int status) {
                    if (status == TextToSpeech.SUCCESS && textToSpeech != null) {
                        int result = textToSpeech.setLanguage(new Locale("tr", "TR"));
                        if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
                            textToSpeech.setLanguage(Locale.getDefault());
                        }
                        isTtsReady = true;
                    }
                }
            });
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public class NativeTTSInterface {
        @JavascriptInterface
        public void announce(final String text) {
            if (text == null || text.trim().isEmpty()) return;
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        View targetView = (appWebView != null) ? appWebView : getWindow().getDecorView();
                        if (targetView != null) {
                            targetView.announceForAccessibility(text);
                        }
                    } catch (Exception e) {
                        e.printStackTrace();
                    }
                }
            });
        }

        @JavascriptInterface
        public boolean isScreenReaderEnabled() {
            try {
                AccessibilityManager am = (AccessibilityManager) getSystemService(Context.ACCESSIBILITY_SERVICE);
                if (am != null) {
                    return am.isEnabled() && am.isTouchExplorationEnabled();
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
            return false;
        }

        @JavascriptInterface
        public void speak(String text, float rate, float pitch, boolean interrupt) {
            if (textToSpeech != null && isTtsReady && text != null && !text.trim().isEmpty()) {
                try {
                    textToSpeech.setSpeechRate(rate > 0 ? rate : 1.0f);
                    textToSpeech.setPitch(pitch > 0 ? pitch : 1.0f);
                    int queueMode = interrupt ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                        textToSpeech.speak(text, queueMode, null, "BULU_ANN_" + System.currentTimeMillis());
                    } else {
                        textToSpeech.speak(text, queueMode, null);
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
        }

        @JavascriptInterface
        public void stop() {
            if (textToSpeech != null && isTtsReady) {
                try {
                    textToSpeech.stop();
                } catch (Exception e) {
                    e.printStackTrace();
                }
            }
        }

        @JavascriptInterface
        public boolean isAvailable() {
            return isTtsReady;
        }
    }

    private void requestAudioPermissions() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                this,
                new String[]{
                    Manifest.permission.RECORD_AUDIO,
                    Manifest.permission.MODIFY_AUDIO_SETTINGS
                },
                AUDIO_PERMISSION_REQUEST_CODE
            );
        }
    }

    @Override
    public void onDestroy() {
        if (textToSpeech != null) {
            try {
                textToSpeech.stop();
                textToSpeech.shutdown();
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
        super.onDestroy();
    }
}

