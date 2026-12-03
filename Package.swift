// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "AntAuth",
    platforms: [.iOS("17.4")],
    products: [
        .library(name: "AntAuth", targets: ["AntAuth"]),
    ],
    targets: [
        .target(
            name: "AntAuthAppAuthCore",
            path: "sdks/ios/Vendor/AppAuth/Sources/AppAuthCore",
            resources: [.copy("Resources/PrivacyInfo.xcprivacy")],
            publicHeadersPath: ""
        ),
        .target(
            name: "AntAuthAppAuth",
            dependencies: ["AntAuthAppAuthCore"],
            path: "sdks/ios/Vendor/AppAuth/Sources/AppAuth",
            sources: ["iOS"],
            resources: [.copy("Resources/PrivacyInfo.xcprivacy")],
            publicHeadersPath: "",
            cSettings: [
                .headerSearchPath("iOS"),
            ]
        ),
        .target(
            name: "AntAuthSupport",
            dependencies: ["AntAuthAppAuth"],
            path: "sdks/ios/Sources/AntAuthSupport",
            publicHeadersPath: "include"
        ),
        .target(
            name: "AntAuth",
            dependencies: ["AntAuthSupport", "AntAuthAppAuth"],
            path: "sdks/ios/Sources/AntAuth"
        ),
        .testTarget(
            name: "AntAuthTests",
            dependencies: ["AntAuth"],
            path: "sdks/ios/Tests/AntAuthTests",
            resources: [.copy("Fixtures")]
        ),
    ]
)
