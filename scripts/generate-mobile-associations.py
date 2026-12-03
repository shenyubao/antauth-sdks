#!/usr/bin/env python3
"""Generate public domain association files only after actual app identities are known."""

import argparse
import json
from pathlib import Path
import re

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--android-package")
parser.add_argument("--android-sha256", action="append", default=[])
parser.add_argument("--android-passkeys", action="store_true", help="Also allow the identified Android app to use credentials on the RP domain")
parser.add_argument("--ios-team-id")
parser.add_argument("--wechat-ios-sdk-path", default="/mobile/ios/wechat-sdk/*")
parser.add_argument("--ios-bundle-id")
parser.add_argument("--output", type=Path, required=True)
args = parser.parse_args()
package = r"[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+"
bundle = r"[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+"
if not args.android_package and not args.ios_bundle_id:
    parser.error("provide at least one actual Android/iOS app identity")
if bool(args.android_package) != bool(args.android_sha256):
    parser.error(
        "Android package and at least one signing SHA-256 are required together"
    )
if args.android_passkeys and not args.android_package:
    parser.error("Android Passkey association requires an Android package and signing SHA-256")
if args.android_package and not re.fullmatch(package, args.android_package):
    parser.error("invalid Android package")
if any(
    not re.fullmatch(r"(?:[0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2}", value)
    for value in args.android_sha256
):
    parser.error("Android signing SHA-256 must contain 32 colon-separated bytes")
if bool(args.ios_team_id) != bool(args.ios_bundle_id):
    parser.error("iOS Team ID and Bundle ID are required together")
if args.ios_bundle_id and (
    not re.fullmatch(bundle, args.ios_bundle_id)
    or not re.fullmatch(r"[A-Z0-9]{10}", args.ios_team_id)
):
    parser.error("invalid iOS Team ID or Bundle ID")
directory = args.output / ".well-known"
directory.mkdir(parents=True, exist_ok=True)
if args.android_package:
    data = [
        {
            "relation": ["delegate_permission/common.handle_all_urls"] + (
                ["delegate_permission/common.get_login_creds"] if args.android_passkeys else []
            ),
            "target": {
                "namespace": "android_app",
                "package_name": args.android_package,
                "sha256_cert_fingerprints": [
                    value.upper() for value in args.android_sha256
                ],
            },
        }
    ]
    (directory / "assetlinks.json").write_text(json.dumps(data, indent=2) + "\n")
if args.ios_bundle_id:
    if not re.fullmatch(r"/[A-Za-z0-9_/-]+/\*", args.wechat_ios_sdk_path):
        parser.error("invalid WeChat iOS SDK URL path")
    app_id = args.ios_team_id + "." + args.ios_bundle_id
    data = {
        "applinks": {
            "details": [
                {"appIDs": [app_id], "components": [
                    {"/": "/mobile/ios/callback"}, {"/": "/mobile/ios/wechat"},
                    {"/": args.wechat_ios_sdk_path},
                ]}
            ]
        },
        "webcredentials": {"apps": [app_id]},
    }
    (directory / "apple-app-site-association").write_text(
        json.dumps(data, indent=2) + "\n"
    )
print(
    "Generated public association files; deployment and device verification remain separate"
)
