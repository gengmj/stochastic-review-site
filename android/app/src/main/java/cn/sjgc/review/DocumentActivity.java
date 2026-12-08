package cn.sjgc.review;

import android.app.Activity;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.pdf.PdfRenderer;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.view.Gravity;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;

/** 内置离线PDF/原图查看，不依赖另外安装PDF阅读器。 */
public final class DocumentActivity extends Activity {
    private PdfRenderer pdf;
    private ParcelFileDescriptor descriptor;
    private ImageView image;
    private TextView label;
    private Button previous,next,zoomOut,zoomIn;
    private int page=0;
    private float zoom=1;
    private Bitmap bitmap;
    private File temp;
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(0xffeef1f6);
        LinearLayout bar=new LinearLayout(this);bar.setGravity(Gravity.CENTER_VERTICAL);bar.setPadding(8,4,8,4);
        Button close=new Button(this);close.setText("返回");close.setOnClickListener(v->finish());bar.addView(close);
        previous=new Button(this);previous.setText("上一页");previous.setOnClickListener(v->{page--;render();});bar.addView(previous);
        label=new TextView(this);label.setTextColor(0xff182539);label.setGravity(Gravity.CENTER);bar.addView(label,new LinearLayout.LayoutParams(0,-2,1));
        next=new Button(this);next.setText("下一页");next.setOnClickListener(v->{page++;render();});bar.addView(next);
        root.addView(bar,new LinearLayout.LayoutParams(-1,-2));
        LinearLayout zoomBar=new LinearLayout(this);zoomBar.setGravity(Gravity.CENTER);
        zoomOut=new Button(this);zoomOut.setText("缩小");zoomOut.setOnClickListener(v->{zoom=Math.max(.75f,zoom-.25f);render();});zoomBar.addView(zoomOut);
        zoomIn=new Button(this);zoomIn.setText("放大");zoomIn.setOnClickListener(v->{zoom=Math.min(2.5f,zoom+.25f);render();});zoomBar.addView(zoomIn);root.addView(zoomBar);
        ScrollView scroll=new ScrollView(this);android.widget.HorizontalScrollView horizontal=new android.widget.HorizontalScrollView(this);
        image=new ImageView(this);image.setAdjustViewBounds(true);image.setScaleType(ImageView.ScaleType.FIT_CENTER);horizontal.addView(image);scroll.addView(horizontal);root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));setContentView(root);
        String asset=getIntent().getStringExtra("asset");
        if(asset==null||!asset.startsWith("site/")||asset.contains("..")||asset.contains("\\")){finish();return;}
        try{
            if(asset.toLowerCase().endsWith(".pdf")){
                temp=new File(getCacheDir(),"document-preview.pdf");try(InputStream in=getAssets().open(asset);FileOutputStream out=new FileOutputStream(temp)){byte[] b=new byte[16384];int n;while((n=in.read(b))!=-1)out.write(b,0,n);}
                descriptor=ParcelFileDescriptor.open(temp,ParcelFileDescriptor.MODE_READ_ONLY);pdf=new PdfRenderer(descriptor);
            }else{
                try(InputStream in=getAssets().open(asset)){bitmap=android.graphics.BitmapFactory.decodeStream(in);}
                previous.setVisibility(android.view.View.GONE);next.setVisibility(android.view.View.GONE);label.setText("资料原图");
            }
            if(state!=null){page=state.getInt("page");zoom=state.getFloat("zoom",1);}
            image.post(this::render);
        }catch(Exception e){label.setText("无法打开该资料");}
    }
    private void render(){
        int width=Math.max(320,getResources().getDisplayMetrics().widthPixels);
        if(pdf!=null){page=Math.max(0,Math.min(page,pdf.getPageCount()-1));try(PdfRenderer.Page p=pdf.openPage(page)){
            int w=Math.min(2400,Math.round(width*zoom)),h=Math.round((float)w*p.getHeight()/p.getWidth());Bitmap old=bitmap;bitmap=Bitmap.createBitmap(w,h,Bitmap.Config.ARGB_8888);bitmap.eraseColor(Color.WHITE);Matrix matrix=new Matrix();matrix.setScale((float)w/p.getWidth(),(float)h/p.getHeight());p.render(bitmap,null,matrix,PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);image.setImageBitmap(bitmap);if(old!=null)old.recycle();
            image.getLayoutParams().width=w;image.getLayoutParams().height=h;image.requestLayout();label.setText((page+1)+" / "+pdf.getPageCount());previous.setEnabled(page>0);next.setEnabled(page<pdf.getPageCount()-1);
        }}else if(bitmap!=null){image.setImageBitmap(bitmap);int w=Math.round(width*zoom),h=Math.round((float)w*bitmap.getHeight()/bitmap.getWidth());image.getLayoutParams().width=w;image.getLayoutParams().height=h;image.requestLayout();}
    }
    @Override protected void onSaveInstanceState(Bundle out){out.putInt("page",page);out.putFloat("zoom",zoom);super.onSaveInstanceState(out);}
    @Override protected void onDestroy(){image.setImageDrawable(null);if(bitmap!=null)bitmap.recycle();if(pdf!=null)pdf.close();try{if(descriptor!=null)descriptor.close();}catch(Exception ignored){}super.onDestroy();}
}
