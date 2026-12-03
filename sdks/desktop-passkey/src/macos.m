#import <Foundation/Foundation.h>
#import <AppKit/AppKit.h>
#import <AuthenticationServices/AuthenticationServices.h>

typedef void (*AntAuthCompletion)(void *,const char *,const char *);
static NSMutableSet *operations;
static NSData *decode(NSString *value) {
    NSString *base=[[value stringByReplacingOccurrencesOfString:@"-" withString:@"+"] stringByReplacingOccurrencesOfString:@"_" withString:@"/"];
    while(base.length%4)base=[base stringByAppendingString:@"="];
    return [[NSData alloc] initWithBase64EncodedString:base options:0];
}
static NSString *encode(NSData *value) {
    return [[[[value base64EncodedStringWithOptions:0] stringByReplacingOccurrencesOfString:@"+" withString:@"-"] stringByReplacingOccurrencesOfString:@"/" withString:@"_"] stringByReplacingOccurrencesOfString:@"=" withString:@""];
}
API_AVAILABLE(macos(13.0))
@interface AntAuthPasskey : NSObject <ASAuthorizationControllerDelegate,ASAuthorizationControllerPresentationContextProviding>
@property NSWindow *anchor;
@property ASAuthorizationController *controller;
@property void *context;
@property AntAuthCompletion completion;
@property BOOL finished;
- (void)finish:(NSDictionary *)value error:(NSString *)error;
@end
@implementation AntAuthPasskey
- (ASPresentationAnchor)presentationAnchorForAuthorizationController:(ASAuthorizationController *)controller { return self.anchor; }
- (void)finish:(NSDictionary *)value error:(NSString *)error {
    if(self.finished)return;self.finished=YES;
    NSData *json=value?[NSJSONSerialization dataWithJSONObject:value options:0 error:nil]:nil;
    NSString *raw=json?[[NSString alloc]initWithData:json encoding:NSUTF8StringEncoding]:nil;
    self.completion(self.context,raw.UTF8String,error.UTF8String);
    self.controller.delegate=nil;self.controller=nil;[operations removeObject:self];
}
- (void)authorizationController:(ASAuthorizationController *)controller didCompleteWithError:(NSError *)error {
    [self finish:nil error:error.code==ASAuthorizationErrorCanceled?@"cancelled":@"native_passkey_failed"];
}
- (void)authorizationController:(ASAuthorizationController *)controller didCompleteWithAuthorization:(ASAuthorization *)authorization {
    id credential=authorization.credential;
    if([credential isKindOfClass:[ASAuthorizationPlatformPublicKeyCredentialAssertion class]]){
        ASAuthorizationPlatformPublicKeyCredentialAssertion *assertion=credential;
        [self finish:@{@"id":encode(assertion.credentialID),@"rawId":encode(assertion.credentialID),@"type":@"public-key",@"authenticatorAttachment":@"platform",@"clientExtensionResults":@{},@"response":@{@"clientDataJSON":encode(assertion.rawClientDataJSON),@"authenticatorData":encode(assertion.rawAuthenticatorData),@"signature":encode(assertion.signature),@"userHandle":assertion.userID?encode(assertion.userID):[NSNull null]}} error:nil];
    }else if([credential isKindOfClass:[ASAuthorizationPlatformPublicKeyCredentialRegistration class]]){
        ASAuthorizationPlatformPublicKeyCredentialRegistration *registration=credential;
        if(!registration.rawAttestationObject){[self finish:nil error:@"invalid_response"];return;}
        [self finish:@{@"id":encode(registration.credentialID),@"rawId":encode(registration.credentialID),@"type":@"public-key",@"authenticatorAttachment":@"platform",@"clientExtensionResults":@{},@"response":@{@"clientDataJSON":encode(registration.rawClientDataJSON),@"attestationObject":encode(registration.rawAttestationObject),@"transports":@[@"internal"]}} error:nil];
    }else [self finish:nil error:@"invalid_response"];
}
@end

void antauth_passkey_perform(const char *raw,void *parent,bool is_view,bool registration,void *context,AntAuthCompletion complete){
    NSString *input=[NSString stringWithUTF8String:raw];
    dispatch_async(dispatch_get_main_queue(),^{
        if(@available(macOS 13.0,*)){
            NSDictionary *options=[NSJSONSerialization JSONObjectWithData:[input dataUsingEncoding:NSUTF8StringEncoding] options:0 error:nil];
            NSString *rp=registration?options[@"rp"][@"id"]:options[@"rpId"];
            NSData *challenge=decode(options[@"challenge"]);
            NSWindow *window=is_view?[(__bridge NSView *)parent window]:(__bridge NSWindow *)parent;
            if(!window||!rp.length||!challenge.length){complete(context,NULL,"invalid_options");return;}
            ASAuthorizationPlatformPublicKeyCredentialProvider *provider=[[ASAuthorizationPlatformPublicKeyCredentialProvider alloc]initWithRelyingPartyIdentifier:rp];
            ASAuthorizationRequest *request;
            NSString *uv=options[@"userVerification"]?:options[@"authenticatorSelection"][@"userVerification"]?:@"required";
            if(registration){
                NSDictionary *user=options[@"user"];
                ASAuthorizationPlatformPublicKeyCredentialRegistrationRequest *create=[provider createCredentialRegistrationRequestWithChallenge:challenge name:user[@"name"] userID:decode(user[@"id"])];
                create.userVerificationPreference=uv;
                if(@available(macOS 13.5,*)){
                    NSMutableArray *excluded=[NSMutableArray array];for(NSDictionary *item in options[@"excludeCredentials"]){NSData *identifier=decode(item[@"id"]);if(identifier)[excluded addObject:[[ASAuthorizationPlatformPublicKeyCredentialDescriptor alloc]initWithCredentialID:identifier]];}
                    create.excludedCredentials=excluded;
                }
                request=create;
            }else{
                ASAuthorizationPlatformPublicKeyCredentialAssertionRequest *get=[provider createCredentialAssertionRequestWithChallenge:challenge];get.userVerificationPreference=uv;
                NSMutableArray *allowed=[NSMutableArray array];for(NSDictionary *item in options[@"allowCredentials"]){NSData *identifier=decode(item[@"id"]);if(identifier)[allowed addObject:[[ASAuthorizationPlatformPublicKeyCredentialDescriptor alloc]initWithCredentialID:identifier]];}
                get.allowedCredentials=allowed;request=get;
            }
            if(!operations)operations=[NSMutableSet set];
            AntAuthPasskey *operation=[AntAuthPasskey new];operation.anchor=window;operation.context=context;operation.completion=complete;
            operation.controller=[[ASAuthorizationController alloc]initWithAuthorizationRequests:@[request]];
            operation.controller.delegate=operation;operation.controller.presentationContextProvider=operation;[operations addObject:operation];[operation.controller performRequests];
        }else complete(context,NULL,"unsupported");
    });
}
void antauth_passkey_cancel(void){dispatch_async(dispatch_get_main_queue(),^{if(@available(macOS 13.0,*)){for(AntAuthPasskey *operation in [operations copy]){[operation.controller cancel];[operation finish:nil error:@"cancelled"];}}});}
