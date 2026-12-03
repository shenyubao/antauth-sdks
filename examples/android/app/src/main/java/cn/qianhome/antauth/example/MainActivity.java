package cn.qianhome.antauth.example;
import android.app.Activity;
import android.os.Bundle;
public final class MainActivity extends Activity {
    @Override public void onCreate(Bundle state) { super.onCreate(state); var auth = ((ExampleApplication)getApplication()).auth; auth.accept(getIntent()); auth.present(this); finish(); }
}
