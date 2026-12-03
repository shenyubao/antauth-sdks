#!/usr/bin/env python3
"""Verify the SDK's pinned, private AppAuth sources without trusting a registry build."""
import hashlib
from pathlib import Path
import re
import sys
import tarfile
import tempfile

REVISION = "a972daac82d449d58ab119e91c68153e29ddac33"
SHA256 = "72f2a88dc0310ff29f1711cdb727ab4902e22f7f2fd59dee319448c294ce2d9e"
if sys.version_info < (3, 12):
    raise SystemExit("Python 3.12+ required")
sdk = Path(__file__).resolve().parents[2] / "sdks" / "ios"
archive = sdk / "Vendor" / "AppAuth-source.tar.gz"
if hashlib.sha256(archive.read_bytes()).hexdigest() != SHA256:
    raise SystemExit("AppAuth source archive checksum mismatch")
with tempfile.TemporaryDirectory() as scratch:
    with tarfile.open(archive) as package:
        package.extractall(scratch, filter="data")
    source = Path(scratch) / f"AppAuth-iOS-{REVISION}"
    for name in ("OIDIDToken.m", "OIDAuthState.m"):
        path = source / "Sources" / "AppAuthCore" / name
        text, count = re.subn(r"NSLog\(.*?\);", "/* AntAuth: protocol data logging removed. */", path.read_text(), flags=re.S)
        if count != 1:
            raise SystemExit("Pinned AppAuth logging patch mismatch")
        path.write_text(text)
    defines = source / "Sources" / "AppAuthCore" / "OIDDefines.h"
    defines.write_text(defines.read_text().replace("#ifdef _APPAUTHTRACE", "#if 0 /* AntAuth: never enable credential tracing. */"))
    for path in (source / "Sources").rglob("*"):
        if path.is_file() and path.suffix in {".h", ".m", ".mm"}:
            text = re.sub(r"\bOID[A-Za-z0-9_]*", lambda match: "AA" + match.group(), path.read_text())
            path.write_text(text.replace("@import AppAuth;", "@import AntAuthAppAuth;").replace("<AppAuthCore/", "<AntAuthAppAuthCore/").replace("<AppAuth/", "<AntAuthAppAuth/"))
    for path in sorted((source / "Sources").rglob("*"), key=lambda path: len(path.parts), reverse=True):
        if path.is_file() and path.name.startswith("OID"):
            path.rename(path.with_name("AA" + path.name))
    path = source / "Package.swift"
    text = path.read_text().replace('name: "AppAuth"', 'name: "AntAuthAppAuth"').replace('name: "AppAuthCore"', 'name: "AntAuthAppAuthCore"').replace('name: "AppAuthTV"', 'name: "AntAuthAppAuthTV"').replace('dependencies: ["AppAuthCore"]', 'dependencies: ["AntAuthAppAuthCore"]').replace('targets: ["AppAuthCore"]', 'targets: ["AntAuthAppAuthCore"]').replace('targets: ["AppAuth"]', 'targets: ["AntAuthAppAuth"]').replace('targets: ["AppAuthTV"]', 'targets: ["AntAuthAppAuthTV"]')
    path.write_text(text[:text.index("        .testTarget(")] + "    ]\n)\n")
    for path in [source / "Package.swift", source / "LICENSE", *(source / "Sources").rglob("*")]:
        if path.is_file() and path.read_bytes() != (sdk / "Vendor" / "AppAuth" / path.relative_to(source)).read_bytes():
            raise SystemExit("SDK vendored AppAuth differs from its reproducible patch: " + str(path.relative_to(source)))
print("Verified private AppAuth 3.0.0: pinned source, credential logging disabled, AAOID namespace")
