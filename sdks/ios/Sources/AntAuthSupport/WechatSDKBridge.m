#import "WechatSDKBridge.h"
#import <objc/message.h>
#import <objc/runtime.h>

@interface WechatSDKBridge ()
@property(nonatomic, copy) void (^callback)(NSString *, NSString *, NSString *);
@end
@implementation WechatSDKBridge
+ (BOOL)available { return NSClassFromString(@"WXApi") != Nil; }
- (instancetype)initWithCallback:(void (^)(NSString *, NSString *, NSString *))callback {
    if ((self = [super init])) { _callback = [callback copy]; Protocol *protocol = NSProtocolFromString(@"WXApiDelegate"); if (protocol) class_addProtocol([self class], protocol); }
    return self;
}
- (BOOL)registerAppID:(NSString *)appID universalLink:(NSString *)link {
    Class api = NSClassFromString(@"WXApi"); SEL installed = NSSelectorFromString(@"isWXAppInstalled"), registration = NSSelectorFromString(@"registerApp:universalLink:");
    if (!api || ![api respondsToSelector:installed] || ![api respondsToSelector:registration]) return NO;
    return ((BOOL(*)(id,SEL))objc_msgSend)(api,installed) && ((BOOL(*)(id,SEL,id,id))objc_msgSend)(api,registration,appID,link);
}
- (void)authorizeState:(NSString *)state completion:(void (^)(BOOL))completion {
    Class type = NSClassFromString(@"SendAuthReq"), api = NSClassFromString(@"WXApi"); SEL send = NSSelectorFromString(@"sendReq:completion:");
    if (!type || ![api respondsToSelector:send]) { completion(NO); return; }
    id request = [[type alloc] init]; [request setValue:@"snsapi_userinfo" forKey:@"scope"]; [request setValue:state forKey:@"state"];
    ((void(*)(id,SEL,id,id))objc_msgSend)(api,send,request,completion);
}
- (void)launchUser:(NSString *)originalID path:(NSString *)path version:(NSInteger)version completion:(void (^)(BOOL))completion {
    Class type = NSClassFromString(@"WXLaunchMiniProgramReq"), api = NSClassFromString(@"WXApi"); SEL send = NSSelectorFromString(@"sendReq:completion:");
    if (!type || ![api respondsToSelector:send]) { completion(NO); return; }
    id request = [[type alloc] init]; [request setValue:originalID forKey:@"userName"]; [request setValue:path forKey:@"path"]; [request setValue:@(version) forKey:@"miniProgramType"];
    ((void(*)(id,SEL,id,id))objc_msgSend)(api,send,request,completion);
}
- (BOOL)handleURL:(NSURL *)url { Class api=NSClassFromString(@"WXApi");SEL selector=NSSelectorFromString(@"handleOpenURL:delegate:");return [api respondsToSelector:selector] && ((BOOL(*)(id,SEL,id,id))objc_msgSend)(api,selector,url,self); }
- (BOOL)handleActivity:(NSUserActivity *)activity { Class api=NSClassFromString(@"WXApi");SEL selector=NSSelectorFromString(@"handleOpenUniversalLink:delegate:");return [api respondsToSelector:selector] && ((BOOL(*)(id,SEL,id,id))objc_msgSend)(api,selector,activity,self); }
- (void)onReq:(id)request { @try { if ([request isKindOfClass:NSClassFromString(@"ShowMessageFromWXReq")]) { NSString *message=[request valueForKeyPath:@"message.messageExt"]; if(message.length)_callback(@"mini",message,@""); } } @catch(NSException *ignored){} }
- (void)onResp:(id)response { @try { if ([[response valueForKey:@"errCode"] integerValue] != 0) _callback(@"cancel",@"",@"");else if([response isKindOfClass:NSClassFromString(@"SendAuthResp")])_callback(@"mobile",[response valueForKey:@"code"]?:@"",[response valueForKey:@"state"]?:@"");else if([response isKindOfClass:NSClassFromString(@"WXLaunchMiniProgramResp")])_callback(@"mini",[response valueForKey:@"extMsg"]?:@"",@""); } @catch(NSException *ignored){_callback(@"cancel",@"",@"");} }
@end
