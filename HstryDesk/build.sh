#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
base="${1:-拾页.app}"
contents="$base/Contents"
resources="$contents/Resources"
mkdir -p "$contents/MacOS" "$resources"
cp -R src/ui src/vendor src/*.mjs "$resources/"
python3 build_extension.py
cp Shiye-Gemini.zip "$resources/ui/"
if [ ! -f "$resources/node" ]; then
  cp "$(command -v node)" "$resources/node"
  cp "$(dirname "$(command -v node)")/../LICENSE" "$resources/Node-LICENSE"
fi
if [ -f src/AppIcon.icns ]; then cp src/AppIcon.icns "$resources/"; fi
cat > "$contents/Info.plist" <<'END'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>Shiye</string>
<key>CFBundleName</key><string>拾页</string>
<key>CFBundleIconFile</key><string>AppIcon</string>
<key>CFBundleIdentifier</key><string>local.shiye.archive</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.5.0</string>
<key>CFBundleVersion</key><string>8</string>
<key>LSMinimumSystemVersion</key><string>14.0</string>
<key>NSHighResolutionCapable</key><true/>
<key>LSUIElement</key><true/>
<key>NSPrincipalClass</key><string>NSApplication</string>
</dict></plist>
END
swiftc -swift-version 5 -module-cache-path /private/tmp/shiye-module-cache -target arm64-apple-macos14.0 -framework Cocoa -O src/App.swift -o "$contents/MacOS/Shiye"
codesign --force --sign - "$base"
