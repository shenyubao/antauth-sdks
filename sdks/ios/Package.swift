// swift-tools-version: 5.9
import PackageDescription
let package = Package(name: "AntAuth", platforms: [.iOS("17.4")], products: [.library(name: "AntAuth", targets: ["AntAuth"])], dependencies: [.package(path: "Vendor/AppAuth")], targets: [
    .target(name: "AntAuthSupport", dependencies: [.product(name: "AntAuthAppAuth", package: "AppAuth")], publicHeadersPath: "include"),
    .target(name: "AntAuth", dependencies: ["AntAuthSupport", .product(name: "AntAuthAppAuth", package: "AppAuth")]),
    .testTarget(name: "AntAuthTests", dependencies: ["AntAuth"], resources: [.copy("Fixtures")])
])
