#import "HTTPSUserAgent.h"
#import <AuthenticationServices/AuthenticationServices.h>

@interface HTTPSUserAgent () <ASWebAuthenticationPresentationContextProviding>
@property(nonatomic, strong) UIWindow *window;
@property(nonatomic, strong) NSURL *redirectURL;
@property(nonatomic, strong) ASWebAuthenticationSession *web;
@property(nonatomic, copy, nullable) NSString *appleHandoffFragment;
@end

@implementation HTTPSUserAgent
- (instancetype)initWithWindow:(UIWindow *)window redirectURL:(NSURL *)redirectURL {
    return [self initWithWindow:window redirectURL:redirectURL appleHandoffFragment:nil];
}
- (instancetype)initWithWindow:(UIWindow *)window
                   redirectURL:(NSURL *)redirectURL
            appleHandoffFragment:(nullable NSString *)fragment {
    if ((self = [super init])) {
        _window = window;
        _redirectURL = redirectURL;
        _appleHandoffFragment = [fragment copy];
    }
    return self;
}
- (BOOL)presentExternalUserAgentRequest:(id<AAOIDExternalUserAgentRequest>)request session:(id<AAOIDExternalUserAgentSession>)session {
    if (![_redirectURL.scheme isEqualToString:@"https"] || !_redirectURL.host || _web) return NO;
    ASWebAuthenticationSessionCallback *callback = [ASWebAuthenticationSessionCallback callbackWithHTTPSHost:_redirectURL.host path:_redirectURL.path];
    NSURL *authorizationURL = request.externalUserAgentRequestURL;
    BOOL appleHandoff = _appleHandoffFragment != nil;
    if (appleHandoff) {
        NSURLComponents *components = [NSURLComponents componentsWithURL:authorizationURL resolvingAgainstBaseURL:NO];
        if (![components.scheme isEqualToString:@"https"] || components.fragment != nil) return NO;
        components.percentEncodedFragment = _appleHandoffFragment;
        _appleHandoffFragment = nil;
        authorizationURL = components.URL;
        if (!authorizationURL) return NO;
    }
    __weak HTTPSUserAgent *weakSelf = self;
    _web = [[ASWebAuthenticationSession alloc] initWithURL:authorizationURL callback:callback completionHandler:^(NSURL *url, NSError *error) {
        // AppAuth checks exact redirect URI and state, beyond the OS host/path match.
        if (url) {
            NSError *resumeError = nil;
            if (![session resumeExternalUserAgentFlowWithURL:url error:&resumeError])
                [session failExternalUserAgentFlowWithError:[NSError errorWithDomain:@"AntAuth" code:1 userInfo:nil]];
        } else {
            [session failExternalUserAgentFlowWithError:[NSError errorWithDomain:@"AntAuth" code:2 userInfo:nil]];
        }
        weakSelf.web = nil;
    }];
    _web.presentationContextProvider = self;
    _web.prefersEphemeralWebBrowserSession = appleHandoff;
    if (![_web start]) { _web = nil; return NO; }
    return YES;
}
- (void)dismissExternalUserAgentAnimated:(BOOL)animated completion:(void (^)(void))completion {
    [_web cancel]; _web = nil; completion();
}
- (ASPresentationAnchor)presentationAnchorForWebAuthenticationSession:(ASWebAuthenticationSession *)session { return _window; }
@end
