#import <AntAuthSpec/AntAuthSpec.h>
#import "AntAuthReactNative-Swift.h"

@interface AntAuthModule : NSObject <NativeAntAuthSpec>
@property(nonatomic, strong) AntAuthAdapter *adapter;
@end
@implementation AntAuthModule
+ (NSString *)moduleName { return @"NativeAntAuth"; }
+ (BOOL)requiresMainQueueSetup { return YES; }
- (instancetype)init { if ((self = [super init])) _adapter = [AntAuthAdapter new]; return self; }
- (dispatch_queue_t)methodQueue { return dispatch_get_main_queue(); }
- (void)configure:(NSString *)configuration resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{
    NSError *error = nil; [self.adapter configure:configuration error:&error]; if (error) reject(@"invalid_configuration", @"应用配置无效。", nil); else resolve(nil);
 }); }
- (void)present:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ [self.adapter present]; resolve(nil);  }); }
- (void)start:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ if (![self.adapter canRun]) { reject(@"operation_in_progress", @"请先配置应用并等待当前操作完成。", nil); return; }  [self.adapter start:^(NSString *value) { resolve(value); }];  }); }
- (void)getState:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ resolve([self.adapter state]);  }); }
- (void)submit:(NSString *)action input:(NSString *)input resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ if (![self.adapter canRun]) { reject(@"operation_in_progress", @"请先配置应用并等待当前操作完成。", nil); return; }  [self.adapter submit:action input:input completion:^(NSString *value) { resolve(value); }];  }); }
- (void)refreshTransaction:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ if (![self.adapter canRun]) { reject(@"operation_in_progress", @"请先配置应用并等待当前操作完成。", nil); return; }  [self.adapter refreshTransaction:^(NSString *value) { resolve(value); }];  }); }
- (void)readProfile:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ if (![self.adapter canRun]) { reject(@"operation_in_progress", @"请等待当前操作。", nil); return; } [self.adapter readProfile:^(NSString *value) { resolve(value); }]; }); }
- (void)refreshSession:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ if (![self.adapter canRun]) { reject(@"operation_in_progress", @"请先配置应用并等待当前操作完成。", nil); return; }  [self.adapter refreshSession:^(NSString *value) { resolve(value); }];  }); }
- (void)revoke:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ if (![self.adapter canRun]) { reject(@"operation_in_progress", @"请先配置应用并等待当前操作完成。", nil); return; }  [self.adapter revoke:^{ resolve(nil); }];  }); }
- (void)startBrowserLogout:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ [self.adapter browserLogout]; resolve(nil);  }); }
- (void)cancel:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ if (![self.adapter canRun]) { reject(@"operation_in_progress", @"请先配置应用并等待当前操作完成。", nil); return; }  [self.adapter cancel:^{ resolve(nil); }];  }); }
- (void)signInWithBrowser:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ if (![self.adapter canRun]) { reject(@"operation_in_progress", @"请等待当前操作。", nil); return; } [self.adapter signInWithBrowser:^(NSString *value) { resolve(value); }]; }); }
- (void)signInWithPasskey:(BOOL)registration resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ if (![self.adapter canRun]) { reject(@"operation_in_progress", @"请先配置应用并等待当前操作完成。", nil); return; }  [self.adapter signInWithPasskey:registration completion:^(NSString *value) { resolve(value); }]; }); }
- (void)request:(NSString *)apiName path:(NSString *)path options:(NSString *)options resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject { dispatch_async(dispatch_get_main_queue(), ^{ [self.adapter request:apiName path:path options:options completion:^(NSString *value, NSString *error) { if (error) reject(error, @"业务请求未完成。", nil); else resolve(value); }];  }); }
- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:(const facebook::react::ObjCTurboModule::InitParams &)params { return std::make_shared<facebook::react::NativeAntAuthSpecJSI>(params); }
@end
