// swift-tools-version:5.7
// The swift-tools-version declares the minimum version of Swift required to build this package.
import PackageDescription

/*! @file Package.swift
   @brief AppAuth iOS SDK
   @copyright
       Copyright 2020 The AppAuth Authors. All Rights Reserved.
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

let package = Package(
    name: "AntAuthAppAuth",
    platforms: [
        .macOS(.v12),
        .iOS(.v15),
        .tvOS(.v15),
        .watchOS(.v9)
    ],
    products: [
        .library(
            name: "AntAuthAppAuthCore",
            targets: ["AntAuthAppAuthCore"]),
        .library(
            name: "AntAuthAppAuth",
            targets: ["AntAuthAppAuth"]),
        .library(
            name: "AntAuthAppAuthTV",
            targets: ["AntAuthAppAuthTV"])
    ],
    dependencies: [],
    targets: [
        .target(
            name: "AntAuthAppAuthCore",
            path: "Sources/AppAuthCore",
            resources: [.copy("Resources/PrivacyInfo.xcprivacy")],
            publicHeadersPath: ""
        ),
        .target(
            name: "AntAuthAppAuth",
            dependencies: ["AntAuthAppAuthCore"],
            path: "Sources/AppAuth",
            sources: ["iOS", "macOS"],
            resources: [.copy("Resources/PrivacyInfo.xcprivacy")],
            publicHeadersPath: "",
            cSettings: [
                .headerSearchPath("iOS"),
                .headerSearchPath("macOS"),
                .headerSearchPath("macOS/LoopbackHTTPServer"),
            ]
        ),
        .target(
            name: "AntAuthAppAuthTV",
            dependencies: ["AntAuthAppAuthCore"],
            path: "Sources/AppAuthTV",
            resources: [.copy("Resources/PrivacyInfo.xcprivacy")],
            publicHeadersPath: ""
        ),
    ]
)
