package cn.qianhome.antauth.reactnative;
import com.facebook.react.BaseReactPackage;
import com.facebook.react.bridge.*;
import com.facebook.react.module.model.*;
import java.util.*;
public final class AntAuthPackage extends BaseReactPackage {
    @Override public NativeModule getModule(String name, ReactApplicationContext context) { return name.equals("NativeAntAuth") ? new AntAuthModule(context) : null; }
    @Override public ReactModuleInfoProvider getReactModuleInfoProvider() { return () -> Collections.singletonMap("NativeAntAuth", new ReactModuleInfo("NativeAntAuth", "NativeAntAuth", false, false, false, true)); }
}
