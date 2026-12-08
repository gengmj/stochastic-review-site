package cn.sjgc.review;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.MimeTypeMap;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ProgressBar;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Iterator;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    public static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/assets/site/index.html";
    private static final int PICK_FILE = 41, SAVE_FILE = 42;
    private WebView web;
    private ProgressBar progress;
    private ValueCallback<Uri[]> chooser;
    private final ExecutorService io = Executors.newFixedThreadPool(2);
    private byte[] pendingBytes;
    private String pendingAsset;
    private volatile boolean trustedPage;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().setStatusBarColor(Color.WHITE);
        getWindow().getDecorView().setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        FrameLayout frame = new FrameLayout(this);
        web = new WebView(this);
        frame.addView(web, new FrameLayout.LayoutParams(-1,-1));
        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        frame.addView(progress, new FrameLayout.LayoutParams(-1,6));
        setContentView(frame);
        WebView.setWebContentsDebuggingEnabled(BuildFlags.DEBUG);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setBuiltInZoomControls(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageStarted(WebView view,String url,android.graphics.Bitmap icon) {
                trustedPage = trusted(Uri.parse(url));
                if (!trustedPage) view.stopLoading();
            }
            @Override public void onPageFinished(WebView view,String url) {
                progress.setVisibility(android.view.View.GONE);
                if (trusted(Uri.parse(url))) web.evaluateJavascript("typeof window.reviewStudio", value -> {
                    if ("\"undefined\"".equals(value)) new AlertDialog.Builder(MainActivity.this)
                        .setTitle("请更新 Android System WebView")
                        .setMessage("当前网页组件未能加载复习界面。请在设备应用商店更新 Android System WebView 或 Chrome 后重试。资料已内置，无需登录。")
                        .setPositiveButton("知道了",null).show();
                });
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request) {
                Uri uri=request.getUrl();
                if (!HOST.equals(uri.getHost())) return null;
                try {
                    String asset=assetPath(uri);
                    if(asset==null) return missing();
                    String ext=MimeTypeMap.getFileExtensionFromUrl(uri.getPath());
                    String mime=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                    if("js".equals(ext))mime="text/javascript";
                    if("json".equals(ext))mime="application/json";
                    if("woff2".equals(ext))mime="font/woff2";
                    if(mime==null)mime="application/octet-stream";
                    return new WebResourceResponse(mime,"UTF-8",200,"OK",
                        Collections.singletonMap("Cache-Control","no-cache"),getAssets().open(asset));
                } catch(Exception e) { return missing(); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request) {
                Uri uri=request.getUrl();
                if(trusted(uri)&&uri.getPath().endsWith("index.html"))return false;
                if(trusted(uri))openAsset(uri.toString());
                else if(request.isForMainFrame())openExternal(uri.toString());
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView v,int n){progress.setProgress(n);}
            @Override public boolean onJsAlert(WebView v,String u,String message,JsResult result){
                new AlertDialog.Builder(MainActivity.this).setMessage(message)
                    .setPositiveButton("确定",(d,w)->result.confirm()).setOnCancelListener(d->result.cancel()).show();return true;
            }
            @Override public boolean onJsConfirm(WebView v,String u,String message,JsResult result){
                new AlertDialog.Builder(MainActivity.this).setMessage(message)
                    .setPositiveButton("继续",(d,w)->result.confirm()).setNegativeButton("取消",(d,w)->result.cancel())
                    .setOnCancelListener(d->result.cancel()).show();return true;
            }
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(chooser!=null)chooser.onReceiveValue(null);
                chooser=callback;
                Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                String[] types=params.getAcceptTypes();if(types!=null&&types.length>0&&types[0]!=null&&!types[0].isEmpty())intent.putExtra(Intent.EXTRA_MIME_TYPES,types);
                try{startActivityForResult(intent,PICK_FILE);}catch(ActivityNotFoundException e){chooser.onReceiveValue(null);chooser=null;toast("设备未提供文件选择器");}
                return true;
            }
            @Override public boolean onConsoleMessage(ConsoleMessage message){
                if(BuildFlags.DEBUG&&message.messageLevel()==ConsoleMessage.MessageLevel.ERROR)
                    android.util.Log.e("StudyWebView",message.message());
                return true;
            }
        });
        web.setDownloadListener((url,agent,disposition,mime,length)->{if(trusted(Uri.parse(url)))saveAsset(url,lastName(url),mime);});
        web.loadUrl(HOME);
    }

    static boolean trusted(Uri uri){return "https".equals(uri.getScheme())&&HOST.equals(uri.getHost())&&uri.getPath()!=null&&uri.getPath().startsWith("/assets/site/");}
    static String assetPath(Uri uri){
        if(!trusted(uri))return null;
        String path=uri.getPath().substring("/assets/".length());
        for(String part:path.split("/"))if(part.equals("..")||part.equals(".")||part.indexOf('\\')>=0)return null;
        return path;
    }
    static String lastName(String url){String name=Uri.parse(url).getLastPathSegment();return name==null?"随机过程资料":name;}
    private WebResourceResponse missing(){return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream("Not found".getBytes(StandardCharsets.UTF_8)));}
    private void toast(String message){runOnUiThread(()->Toast.makeText(this,message,Toast.LENGTH_LONG).show());}
    private void openExternal(String url){
        Uri uri=Uri.parse(url);if(!"https".equals(uri.getScheme())&&!"http".equals(uri.getScheme()))return;
        runOnUiThread(()->{try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}catch(ActivityNotFoundException e){toast("设备没有可打开此链接的浏览器");}});
    }
    private void openAsset(String url){
        if(assetPath(Uri.parse(url))==null)return;
        runOnUiThread(()->startActivity(new Intent(this,DocumentActivity.class).putExtra("asset",assetPath(Uri.parse(url)))));
    }
    private void beginSave(String name,String mime,byte[] bytes,String asset){
        runOnUiThread(()->{
            if(pendingBytes!=null||pendingAsset!=null){toast("请先完成当前保存操作");return;}
            pendingBytes=bytes;pendingAsset=asset;
            Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(mime==null?"application/octet-stream":mime).putExtra(Intent.EXTRA_TITLE,name.replace('/','_').replace('\\','_'));
            try{startActivityForResult(intent,SAVE_FILE);}catch(ActivityNotFoundException e){pendingBytes=null;pendingAsset=null;toast("设备未提供文档保存器");}
        });
    }
    private void saveAsset(String url,String name,String mime){String path=assetPath(Uri.parse(url));if(path!=null)beginSave(name,mime,null,path);}
    private void printB5(){
        runOnUiThread(()->{
            try{
                PrintAttributes attrs=new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_B5)
                    .setResolution(new PrintAttributes.Resolution("B5","B5",300,300))
                    .setMinMargins(PrintAttributes.Margins.NO_MARGINS).setColorMode(PrintAttributes.COLOR_MODE_MONOCHROME)
                    .setDuplexMode(PrintAttributes.DUPLEX_MODE_LONG_EDGE).build();
                PrintManager manager=(PrintManager)getSystemService(PRINT_SERVICE);
                manager.print("随机过程_B5双面",web.createPrintDocumentAdapter("随机过程_B5双面"),attrs);
            }catch(Exception e){toast("无法启动系统打印，请检查设备的打印服务是否启用");}
        });
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==PICK_FILE&&chooser!=null){chooser.onReceiveValue(result==RESULT_OK&&data!=null?new Uri[]{data.getData()}:null);chooser=null;}
        if(request==SAVE_FILE){byte[] bytes=pendingBytes;String asset=pendingAsset;pendingBytes=null;pendingAsset=null;
            if(result==RESULT_OK&&data!=null&&data.getData()!=null){Uri uri=data.getData();io.execute(()->{try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                if(bytes!=null)out.write(bytes);else if(asset!=null)try(InputStream in=getAssets().open(asset)){byte[] b=new byte[16384];int n;while((n=in.read(b))!=-1)out.write(b,0,n);}toast("已保存到所选位置");
            }catch(Exception e){toast("保存失败，请重新选择可写入的位置");}});}
        }
    }
    @Override public void onBackPressed(){web.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');if(d){d.close();return true;}return false;})()",value->{if(!"true".equals(value)){if(web.canGoBack())web.goBack();else new AlertDialog.Builder(this).setMessage("退出复习？B5和练习记录已在本机自动保存。")
        .setPositiveButton("退出",(d,w)->finish()).setNegativeButton("继续复习",null).show();}});}
    @Override public void onConfigurationChanged(Configuration config){super.onConfigurationChanged(config);}
    @Override protected void onDestroy(){if(chooser!=null)chooser.onReceiveValue(null);web.removeJavascriptInterface("AndroidBridge");web.destroy();io.shutdown();super.onDestroy();}

    public final class Bridge {
        @JavascriptInterface public String version(){return BuildFlags.VERSION_NAME;}
        @JavascriptInterface public void printB5(){if(trustedPage)MainActivity.this.printB5();}
        @JavascriptInterface public void openAsset(String url){if(trustedPage)MainActivity.this.openAsset(url);}
        @JavascriptInterface public void openLink(String url){if(trustedPage)openExternal(url);}
        @JavascriptInterface public void saveAsset(String url,String name,String mime){if(trustedPage)MainActivity.this.saveAsset(url,name,mime);}
        @JavascriptInterface public void saveText(String name,String mime,String body){if(trustedPage&&body.length()<=4000000)beginSave(name,"application/json".equals(mime)?mime:"text/plain",body.getBytes(StandardCharsets.UTF_8),null);}
        @JavascriptInterface public void request(String id,String endpoint,String method,String headerJson,String body){
            if(!trustedPage)return;
            io.execute(()->{
                int status=0;String response="";HttpURLConnection connection=null;
                try{
                    URL url=new URL(endpoint);String path=url.getPath();
                    if(!"https".equals(url.getProtocol())||url.getUserInfo()!=null||HOST.equals(url.getHost())||!("POST".equals(method)&&path.endsWith("/chat/completions")||"GET".equals(method)&&path.endsWith("/models")))throw new Exception("仅支持HTTPS的模型和对话接口");
                    if(body.length()>1000000)throw new Exception("请求内容过大");
                    connection=(HttpURLConnection)url.openConnection();connection.setInstanceFollowRedirects(false);
                    connection.setConnectTimeout(20000);connection.setReadTimeout(90000);connection.setRequestMethod(method);
                    JSONObject headers=new JSONObject(headerJson);for(Iterator<String> it=headers.keys();it.hasNext();){String k=it.next();if("Authorization".equalsIgnoreCase(k)||"Content-Type".equalsIgnoreCase(k))connection.setRequestProperty(k,headers.getString(k));}
                    if("POST".equals(method)){connection.setDoOutput(true);try(OutputStream out=connection.getOutputStream()){out.write(body.getBytes(StandardCharsets.UTF_8));}}
                    status=connection.getResponseCode();InputStream input=status>=200&&status<300?connection.getInputStream():connection.getErrorStream();
                    if(input!=null)try(InputStream in=input;ByteArrayOutputStream bytes=new ByteArrayOutputStream()){byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1){bytes.write(b,0,n);if(bytes.size()>4000000)throw new Exception("服务响应过大");}response=bytes.toString("UTF-8");}
                }catch(Exception e){status=0;response="网络请求失败，请检查联网状态、HTTPS地址或服务配置";}
                finally{if(connection!=null)connection.disconnect();}
                final int code=status;final String text=response;
                runOnUiThread(()->{if(!isFinishing()&&trustedPage)web.evaluateJavascript("window.studyNative&&window.studyNative._onRequest("+JSONObject.quote(id)+","+code+","+JSONObject.quote(text)+")",null);});
            });
        }
    }
}
