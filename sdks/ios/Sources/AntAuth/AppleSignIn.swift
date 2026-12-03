import AuthenticationServices
import SwiftUI

struct AppleSignInButton: UIViewRepresentable {
    var enabled: Bool
    var action: () -> Void

    func makeUIView(context: Context) -> ASAuthorizationAppleIDButton {
        let button = ASAuthorizationAppleIDButton(type: .signIn, style: .black)
        button.addAction(UIAction { _ in context.coordinator.action() }, for: .touchUpInside)
        return button
    }

    func updateUIView(_ button: ASAuthorizationAppleIDButton, context: Context) {
        context.coordinator.action = action
        button.isEnabled = enabled
    }

    func makeCoordinator() -> Coordinator { Coordinator(action: action) }

    final class Coordinator {
        var action: () -> Void
        init(action: @escaping () -> Void) { self.action = action }
    }
}

@MainActor
final class AppleSignIn: NSObject, ASAuthorizationControllerDelegate,
    ASAuthorizationControllerPresentationContextProviding {
    let window: UIWindow
    private var controller: ASAuthorizationController?
    private var result: CheckedContinuation<ASAuthorizationAppleIDCredential, Error>?

    init(window: UIWindow) { self.window = window }

    func authorize(state: String, nonce: String, scopes: [String]) async throws -> ASAuthorizationAppleIDCredential {
        let request = ASAuthorizationAppleIDProvider().createRequest()
        request.state = state
        request.nonce = nonce
        request.requestedScopes = scopes.compactMap {
            switch $0 {
            case "name": return .fullName
            case "email": return .email
            default: return nil
            }
        }
        return try await withCheckedThrowingContinuation { result in
            let controller = ASAuthorizationController(authorizationRequests: [request])
            self.result = result
            self.controller = controller
            controller.delegate = self
            controller.presentationContextProvider = self
            controller.performRequests()
        }
    }

    func cancel() { controller?.cancel() }

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { window }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let credential = authorization.credential as? ASAuthorizationAppleIDCredential else {
            finish(.failure(ASAuthorizationError(.invalidResponse)))
            return
        }
        finish(.success(credential))
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        finish(.failure(error))
    }

    private func finish(_ outcome: Result<ASAuthorizationAppleIDCredential, Error>) {
        let pending = result
        result = nil
        controller = nil
        pending?.resume(with: outcome)
    }
}
