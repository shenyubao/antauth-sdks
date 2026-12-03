import SwiftUI
import AntAuth

@main struct AntAuthExampleApp: App {
    @StateObject private var auth: AntAuthClient
    init() {
        func setting(_ name: String) -> String { Bundle.main.object(forInfoDictionaryKey: name) as? String ?? "" }
        _auth = StateObject(wrappedValue: AntAuthClient(configuration: AntAuthConfiguration(
            issuer: setting("AuthIssuer"), clientId: setting("AuthClientID"),
            authorizationOrigin: setting("AuthPublicOrigin"), redirectUri: setting("AuthRedirectURI"),
            nativeClientId: setting("AuthNativeClientID"), appleSourceId: setting("AuthAppleSourceID"),
            wechatAppId: setting("AuthWechatAppID"), wechatUniversalLink: setting("AuthWechatUniversalLink"))))
    }
    var body: some Scene {
        WindowGroup { AntAuthView(client: auth)
            .onOpenURL { auth.handleWechatURL($0) }
            .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { auth.handleWechatActivity($0) }
        }
    }
}
