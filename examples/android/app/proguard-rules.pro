# AppAuth's debug/error logs may include protocol data. Strip logging in ALL variants.
-assumenosideeffects class cn.qianhome.antauth.internal.appauth.internal.Logger {
    public static void verbose(...);
    public static void verboseWithStack(...);
    public static void debug(...);
    public static void debugWithStack(...);
    public static void info(...);
    public static void infoWithStack(...);
    public static void warn(...);
    public static void warnWithStack(...);
    public static void error(...);
    public static void errorWithStack(...);
}
