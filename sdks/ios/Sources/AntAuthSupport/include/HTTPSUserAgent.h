#import <UIKit/UIKit.h>
@import AntAuthAppAuth;
NS_ASSUME_NONNULL_BEGIN

/// Uses the verified HTTPS callback introduced in iOS 17.4.
@interface HTTPSUserAgent : NSObject <AAOIDExternalUserAgent>
- (instancetype)initWithWindow:(UIWindow *)window redirectURL:(NSURL *)redirectURL;
- (instancetype)initWithWindow:(UIWindow *)window
                   redirectURL:(NSURL *)redirectURL
            appleHandoffFragment:(nullable NSString *)fragment;
@end
NS_ASSUME_NONNULL_END
