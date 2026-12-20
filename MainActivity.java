package com.rochess.app;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import java.io.*;
public class MainActivity extends Activity {
  String read(String n){try(InputStream in=getAssets().open(n)){ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] b=new byte[4096];for(int i;(i=in.read(b))>0;)o.write(b,0,i);return o.toString("UTF-8");}catch(IOException e){return "";}}
  @Override protected void onCreate(Bundle s){
    super.onCreate(s);
    WebView w=new WebView(this);setContentView(w);
    w.setOverScrollMode(2);w.setLayerType(android.view.View.LAYER_TYPE_HARDWARE,null);w.getSettings().setJavaScriptEnabled(true);w.getSettings().setDomStorageEnabled(true);w.getSettings().setMediaPlaybackRequiresUserGesture(false);
    w.setWebChromeClient(new WebChromeClient(){@Override public void onPermissionRequest(PermissionRequest r){r.grant(r.getResources());}});
    if(checkSelfPermission("android.permission.RECORD_AUDIO")!=0)requestPermissions(new String[]{"android.permission.RECORD_AUDIO"},1);
    String html=read("index.html").replace("<script src=\"app.js\"></script>","<script>"+read("app.js")+"</script>");
    w.loadDataWithBaseURL("https://rochess.local/",html,"text/html","UTF-8",null);
  }
}
