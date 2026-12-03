/*! @file AppAuthCore.h
    @brief AppAuth iOS SDK
    @copyright
        Copyright 2018 The AppAuth Authors. All Rights Reserved.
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
FOUNDATION_EXPORT double AppAuthCoreVersionNumber;

//! Project version string for AppAuthCoreFramework.
FOUNDATION_EXPORT const unsigned char AppAuthCoreVersionString[];

#import <AntAuthAppAuthCore/AAOIDAuthState.h>
#import <AntAuthAppAuthCore/AAOIDAuthStateChangeDelegate.h>
#import <AntAuthAppAuthCore/AAOIDAuthStateErrorDelegate.h>
#import <AntAuthAppAuthCore/AAOIDAuthorizationRequest.h>
#import <AntAuthAppAuthCore/AAOIDAuthorizationResponse.h>
#import <AntAuthAppAuthCore/AAOIDAuthorizationService.h>
#import <AntAuthAppAuthCore/AAOIDError.h>
#import <AntAuthAppAuthCore/AAOIDErrorUtilities.h>
#import <AntAuthAppAuthCore/AAOIDExternalUserAgent.h>
#import <AntAuthAppAuthCore/AAOIDExternalUserAgentRequest.h>
#import <AntAuthAppAuthCore/AAOIDExternalUserAgentSession.h>
#import <AntAuthAppAuthCore/AAOIDGrantTypes.h>
#import <AntAuthAppAuthCore/AAOIDIDToken.h>
#import <AntAuthAppAuthCore/AAOIDRegistrationRequest.h>
#import <AntAuthAppAuthCore/AAOIDRegistrationResponse.h>
#import <AntAuthAppAuthCore/AAOIDResponseTypes.h>
#import <AntAuthAppAuthCore/AAOIDScopes.h>
#import <AntAuthAppAuthCore/AAOIDScopeUtilities.h>
#import <AntAuthAppAuthCore/AAOIDServiceConfiguration.h>
#import <AntAuthAppAuthCore/AAOIDServiceDiscovery.h>
#import <AntAuthAppAuthCore/AAOIDTokenRequest.h>
#import <AntAuthAppAuthCore/AAOIDTokenResponse.h>
#import <AntAuthAppAuthCore/AAOIDTokenUtilities.h>
#import <AntAuthAppAuthCore/AAOIDURLSessionProvider.h>
#import <AntAuthAppAuthCore/AAOIDEndSessionRequest.h>
#import <AntAuthAppAuthCore/AAOIDEndSessionResponse.h>

