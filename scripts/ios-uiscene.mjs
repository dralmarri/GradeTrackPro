#!/usr/bin/env node
// Moves the local iOS project (ios/, not in git) to the UIScene life cycle,
// which apps built with the iOS 27 SDK (Xcode 27) must use, or they crash at
// launch with "UIScene life cycle is required for apps built with this SDK".
//
// Follows Capacitor's 8.5 upgrade guide (capacitorjs.com/docs/updating/8-5):
//   1. a SceneDelegate that creates the window with CAPBridgeViewController
//      and forwards URL / user-activity events to SceneDelegateProxy,
//   2. UIApplicationSceneManifest in Info.plist,
//   3. application(_:configurationForConnecting:options:) in AppDelegate.
// The SceneDelegate class is added inside AppDelegate.swift, so the Xcode
// project file doesn't need a new file registered.
//
// Safe to run any number of times: each step is skipped once it's done.
// Usage: node scripts/ios-uiscene.mjs [path/to/ios/App/App]
import fs from "node:fs";
import path from "node:path";

const appDir = path.resolve(process.argv[2] || "ios/App/App");
const delegatePath = path.join(appDir, "AppDelegate.swift");
const plistPath = path.join(appDir, "Info.plist");

if (!fs.existsSync(delegatePath) || !fs.existsSync(plistPath)) {
  console.log(`[ios-uiscene] no iOS project at ${appDir}, skipping`);
  process.exit(0);
}

const SCENE_DELEGATE = `
// UIScene life cycle (required by the iOS 27 SDK) — added by scripts/ios-uiscene.mjs
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = CAPBridgeViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
`;

const CONFIG_METHOD = `
    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
`;

const MANIFEST = `\t<key>UIApplicationSceneManifest</key>
\t<dict>
\t\t<key>UIApplicationSupportsMultipleScenes</key>
\t\t<false/>
\t\t<key>UISceneConfigurations</key>
\t\t<dict>
\t\t\t<key>UIWindowSceneSessionRoleApplication</key>
\t\t\t<array>
\t\t\t\t<dict>
\t\t\t\t\t<key>UISceneConfigurationName</key>
\t\t\t\t\t<string>Default Configuration</string>
\t\t\t\t\t<key>UISceneDelegateClassName</key>
\t\t\t\t\t<string>$(PRODUCT_MODULE_NAME).SceneDelegate</string>
\t\t\t\t</dict>
\t\t\t</array>
\t\t</dict>
\t</dict>
`;

let changed = [];

// --- AppDelegate.swift -------------------------------------------------------
let swift = fs.readFileSync(delegatePath, "utf8");
const hasSceneFile = fs.existsSync(path.join(appDir, "SceneDelegate.swift"));

if (!/configurationForConnecting/.test(swift)) {
  // insert before the closing brace of the AppDelegate class
  const start = swift.search(/class\s+AppDelegate\b/);
  if (start < 0) throw new Error("[ios-uiscene] AppDelegate class not found in AppDelegate.swift");
  const open = swift.indexOf("{", start);
  let depth = 0, close = -1;
  for (let i = open; i < swift.length; i++) {
    if (swift[i] === "{") depth++;
    else if (swift[i] === "}" && --depth === 0) { close = i; break; }
  }
  if (close < 0) throw new Error("[ios-uiscene] could not find the end of the AppDelegate class");
  swift = swift.slice(0, close).replace(/\s*$/, "\n") + CONFIG_METHOD + swift.slice(close);
  changed.push("AppDelegate: configurationForConnecting");
}
if (!hasSceneFile && !/class\s+SceneDelegate\b/.test(swift)) {
  swift = swift.replace(/\s*$/, "\n") + SCENE_DELEGATE;
  changed.push("AppDelegate.swift: SceneDelegate class");
}
fs.writeFileSync(delegatePath, swift);

// --- Info.plist --------------------------------------------------------------
let plist = fs.readFileSync(plistPath, "utf8");
if (!/<key>UIApplicationSceneManifest<\/key>/.test(plist)) {
  const end = plist.lastIndexOf("</dict>");
  if (end < 0) throw new Error("[ios-uiscene] Info.plist has no top-level <dict>");
  plist = plist.slice(0, end) + MANIFEST + plist.slice(end);
  changed.push("Info.plist: UIApplicationSceneManifest");
}
// The scene delegate builds the window in code; a scene storyboard would
// create a second bridge view controller (guide: remove UISceneStoryboardFile).
const sb = /\s*<key>UISceneStoryboardFile<\/key>\s*<string>[^<]*<\/string>/;
if (sb.test(plist)) {
  plist = plist.replace(sb, "");
  changed.push("Info.plist: removed UISceneStoryboardFile");
}
fs.writeFileSync(plistPath, plist);

console.log(changed.length
  ? `[ios-uiscene] updated: ${changed.join("; ")}`
  : "[ios-uiscene] already on the UIScene life cycle, nothing to do");
