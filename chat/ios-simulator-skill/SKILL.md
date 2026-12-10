---
name: ios-simulator-skill
description: "Use when the user wants help building, testing or debugging an iOS app in the Simulator from claude.ai chat: gives the exact xcodebuild and simctl commands to run on their Mac, writes UI tests, and reads the output, logs, crash reports and screenshots they paste back."
license: "MIT"
compatibility: "claude.ai chat edition of the Claude Code skill `ios-simulator-skill`: chat can't run the Simulator, so the user runs the commands on a Mac with Xcode and pastes back the results."
metadata:
  source: "conorluddy/ios-simulator-skill (chat edition by Syrup-Simple)"
  format: v2
---

# iOS Simulator (chat edition)

Helps build, test and debug iOS apps in the Simulator. In Claude Code on a Mac, the original runs 31 scripts that drive the Simulator directly: tapping by accessibility label, taking screenshots, reading logs. Chat can't reach the user's Mac. This edition gives exact commands for the user to run, writes the tests and fixes, and works from the output, screenshots, logs and crash reports they paste back. It does less than the Claude Code version; for hands-on driving, suggest that version.

## When invoked

1. Gather what exists: the error or goal, any pasted build output, logs, screenshots or crash reports, and attached project files.
2. Ask only for what's missing, usually the scheme name, the bundle ID, and which simulator they use.
3. Say once that the user runs the commands on their Mac (macOS with Xcode installed), and that you work from what they paste back.

## Check current facts first

Xcode, the iOS SDK and `simctl` change every year. Before naming simulator models, iOS versions or flags, check current Apple documentation where you can. Have the user confirm with `xcrun simctl help` and `xcodebuild -showsdks`, and use device names from their `xcrun simctl list devices`, not remembered ones.

## Commands to give the user

Use `booted` for the running simulator, or a UDID from `xcrun simctl list devices`.

| Goal | Command |
|---|---|
| List simulators | `xcrun simctl list devices available` |
| Boot one, and show it | `xcrun simctl boot "<device name or UDID>"`, then `open -a Simulator` |
| Build for the simulator | `xcodebuild -scheme <Scheme> -destination 'platform=iOS Simulator,name=<device>' build` |
| Run tests | `xcodebuild -scheme <Scheme> -destination 'platform=iOS Simulator,name=<device>' test` |
| Install and launch | `xcrun simctl install booted <path/to/App.app>`, then `xcrun simctl launch booted <bundle.id>` |
| Screenshot or video | `xcrun simctl io booted screenshot shot.png` or `xcrun simctl io booted recordVideo clip.mov` |
| Stream the app's logs | `xcrun simctl spawn booted log stream --level debug --predicate 'subsystem == "<bundle.id>"'` |
| Open a URL or deep link | `xcrun simctl openurl booted "<url>"` |
| Grant a permission | `xcrun simctl privacy booted grant photos <bundle.id>` (also `location`, `contacts`, `microphone` and others; `xcrun simctl privacy` lists them) |
| Set a location | `xcrun simctl location booted set <lat>,<lon>` |
| Send a push notification | `xcrun simctl push booted <bundle.id> payload.json` |
| Dark mode | `xcrun simctl ui booted appearance dark` |
| Clean status bar for screenshots | `xcrun simctl status_bar booted override --time 9:41` |
| Reset a simulator | `xcrun simctl erase <UDID>`. **This deletes all its apps and data**, so say so before suggesting it. |

## What chat does well here

- **Build failures:** read the pasted `xcodebuild` output, find the first real error (not the cascade after it), and give the fix.
- **UI tests:** write XCUITest code that finds elements by accessibility identifier or label, never screen position. The user runs it with the test command above.
- **Screenshots:** review layout, text, Dynamic Type and dark mode, and visible accessibility problems such as low contrast, small tap targets or missing labels. Say what a screenshot can't show, such as VoiceOver order.
- **Logs and crashes:** read pasted logs or `.ips` crash reports (in `~/Library/Logs/DiagnosticReports` on the Mac). Point to the crashing thread and frame, and say what to change.
- **Accessibility:** for a full audit, have the user run Accessibility Inspector (Xcode, then Open Developer Tool) against the simulator and paste its findings.

## Workflow

1. **Set up:** list the simulators and pick one, then build.
2. **Run:** install and launch, or run the tests.
3. **Observe:** the user pastes output, logs or screenshots back.
4. **Fix:** diagnose from what was pasted, change code or tests, and give the next command.
5. Repeat until the goal is met. Keep each round to a few commands.

## Final report

Say what was built or tested, what the pasted results showed, what was fixed, and what still needs a run on the Mac. Don't report results the user didn't paste.

## Related skills

- **ios-simulator-skill** in Claude Code on a Mac, when the user wants Claude to drive the Simulator directly.
- **swift-expert** and **mobile-developer** for the app code.
- **accessibility-tester** for a fuller accessibility review.
- **ios-hig-design** for Apple's design guidelines.
