#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@interface WechatSDKBridge : NSObject
+ (BOOL)available;
- (instancetype)initWithCallback:(void (^)(NSString *kind, NSString *value, NSString *state))callback;
- (BOOL)registerAppID:(NSString *)appID universalLink:(NSString *)link;
- (void)authorizeState:(NSString *)state completion:(void (^)(BOOL))completion;
- (void)launchUser:(NSString *)originalID path:(NSString *)path version:(NSInteger)version
        completion:(void (^)(BOOL))completion;
- (BOOL)handleURL:(NSURL *)url;
- (BOOL)handleActivity:(NSUserActivity *)activity;
@end

NS_ASSUME_NONNULL_END
