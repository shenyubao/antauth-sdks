/*! @file AppAuth.h
    @brief AppAuth iOS SDK
    @copyright
        Copyright 2015 Google Inc. All Rights Reserved.
    @copydetails
        Licensed under the Apache License, Version 2.0 (the "License");
        you may not use this file except in compliance with the License.
        You may obtain a copy of the License at

        http://www.apache.org/licenses/LICENSE-2.0

        Unless required by applicable law or agreed to in writing, software
        distributed under the License is distributed on an "AS IS" BASIS,
        WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
        See the License for the specific language governing permissions and
        limitations under the License.
 */

#import <Foundation/Foundation.h>

//! Project version number for AppAuthFramework-iOS.
FOUNDATION_EXPORT double AppAuthVersionNumber;

//! Project version string for AppAuthFramework-iOS.
FOUNDATION_EXPORT const unsigned char AppAuthVersionString[];

#import <AntAuthAppAuth/AAOIDAuthState.h>
#import <AntAuthAppAuth/AAOIDAuthStateChangeDelegate.h>
#import <AntAuthAppAuth/AAOIDAuthStateErrorDelegate.h>
#import <AntAuthAppAuth/AAOIDAuthorizationRequest.h>
#import <AntAuthAppAuth/AAOIDAuthorizationResponse.h>
#import <AntAuthAppAuth/AAOIDAuthorizationService.h>
#import <AntAuthAppAuth/AAOIDError.h>
#import <AntAuthAppAuth/AAOIDErrorUtilities.h>
#import <AntAuthAppAuth/AAOIDExternalUserAgent.h>
#import <AntAuthAppAuth/AAOIDExternalUserAgentRequest.h>
#import <AntAuthAppAuth/AAOIDExternalUserAgentSession.h>
#import <AntAuthAppAuth/AAOIDGrantTypes.h>
#import <AntAuthAppAuth/AAOIDIDToken.h>
#import <AntAuthAppAuth/AAOIDRegistrationRequest.h>
#import <AntAuthAppAuth/AAOIDRegistrationResponse.h>
#import <AntAuthAppAuth/AAOIDResponseTypes.h>
#import <AntAuthAppAuth/AAOIDScopes.h>
#import <AntAuthAppAuth/AAOIDScopeUtilities.h>
#import <AntAuthAppAuth/AAOIDServiceConfiguration.h>
#import <AntAuthAppAuth/AAOIDServiceDiscovery.h>
#import <AntAuthAppAuth/AAOIDTokenRequest.h>
#import <AntAuthAppAuth/AAOIDTokenResponse.h>
#import <AntAuthAppAuth/AAOIDTokenUtilities.h>
#import <AntAuthAppAuth/AAOIDURLSessionProvider.h>
#import <AntAuthAppAuth/AAOIDEndSessionRequest.h>
#import <AntAuthAppAuth/AAOIDEndSessionResponse.h>

#if TARGET_OS_TV
#elif TARGET_OS_WATCH
#elif TARGET_OS_IOS || TARGET_OS_MACCATALYST
#import <AntAuthAppAuth/AAOIDAuthState+IOS.h>
#import <AntAuthAppAuth/AAOIDAuthorizationService+IOS.h>
#import <AntAuthAppAuth/AAOIDExternalUserAgentIOS.h>
#import <AntAuthAppAuth/AAOIDExternalUserAgentIOSCustomBrowser.h>
#import "AppAuth/AAOIDExternalUserAgentCatalyst.h"
#elif TARGET_OS_OSX
#import <AntAuthAppAuth/AAOIDAuthState+Mac.h>
#import <AntAuthAppAuth/AAOIDAuthorizationService+Mac.h>
#import <AntAuthAppAuth/AAOIDExternalUserAgentMac.h>
#import <AntAuthAppAuth/AAOIDRedirectHTTPHandler.h>
#else
#error "Platform Undefined"
#endif

