/**
 * Complete MDN Web APIs Directory Inventory (149 APIs across Groups A–X)
 * Each entry tracks its letter group, baseline/availability category, demo section anchor,
 * and a safe non-throwing runtime feature probe.
 */
(function (global) {
  'use strict';

  function hasProto(Ctor, prop) {
    return Boolean(Ctor && Ctor.prototype && Object.hasOwn(Ctor.prototype, prop));
  }

  function hasCSS(prop, val) {
    return Boolean(global.CSS && CSS.supports && CSS.supports(prop, val));
  }

  var RAW_GROUPS = [
    {
      group: 'A — Attribution & Audio',
      letter: 'A',
      items: [
        ['Attribution Reporting API', '#network-media', function () { return 'attributionReporting' in document || hasProto(HTMLAnchorElement, 'attributionSrc'); }],
        ['Audio Output Devices API', '#network-media', function () { return Boolean(navigator.mediaDevices && navigator.mediaDevices.selectAudioOutput); }],
        ['Audio Session API', '#network-media', function () { return 'audioSession' in navigator; }]
      ]
    },
    {
      group: 'B — Background, Sensors & Messaging',
      letter: 'B',
      items: [
        ['Background Fetch API', '#storage-security', function () { return 'BackgroundFetchManager' in global; }],
        ['Background Synchronization API', '#storage-security', function () { return 'SyncManager' in global; }],
        ['Background Tasks API', '#network-media', function () { return 'requestIdleCallback' in global; }],
        ['Badging API', '#storage-security', function () { return 'setAppBadge' in navigator; }],
        ['Barcode Detection API', '#graphics-ai', function () { return 'BarcodeDetector' in global; }],
        ['Battery Status API', '#storage-security', function () { return 'getBattery' in navigator; }],
        ['Beacon API', '#network-media', function () { return 'sendBeacon' in navigator; }],
        ['Broadcast Channel API', '#network-media', function () { return 'BroadcastChannel' in global; }]
      ]
    },
    {
      group: 'C — CSSOM, Canvas, Clipboard, Cookies & Channels',
      letter: 'C',
      items: [
        ['CSS Custom Highlight API', '#ui-motion', function () { return 'Highlight' in global && 'highlights' in (global.CSS || {}); }],
        ['CSS Font Loading API', '#ui-motion', function () { return 'fonts' in document; }],
        ['CSS Painting API', '#ui-motion', function () { return Boolean(global.CSS && 'paintWorklet' in global.CSS); }],
        ['CSS Properties and Values API', '#ui-motion', function () { return Boolean(global.CSS && CSS.registerProperty); }],
        ['CSS Typed Object Model API', '#ui-motion', function () { return 'attributeStyleMap' in Element.prototype; }],
        ['CSS Object Model (CSSOM)', '#ui-motion', function () { return 'CSSStyleSheet' in global; }],
        ['CSSOM view API', '#ui-motion', function () { return 'matchMedia' in global; }],
        ['Canvas API', '#graphics-ai', function () { return hasProto(HTMLCanvasElement, 'getContext'); }],
        ['Channel Messaging API', '#network-media', function () { return 'MessageChannel' in global; }],
        ['Clipboard API', '#storage-security', function () { return 'clipboard' in navigator; }],
        ['Compression Streams API', '#network-media', function () { return 'CompressionStream' in global; }],
        ['Compute Pressure API', '#network-media', function () { return 'PressureObserver' in global; }],
        ['Console API', '#overview', function () { return 'console' in global; }],
        ['Contact Picker API', '#storage-security', function () { return 'contacts' in navigator; }],
        ['Content Index API', '#storage-security', function () { return 'ContentIndex' in global; }],
        ['Cookie Store API', '#storage-security', function () { return 'cookieStore' in global; }],
        ['Credential Management', '#storage-security', function () { return 'credentials' in navigator; }]
      ]
    },
    {
      group: 'D — DOM, Device & PiP',
      letter: 'D',
      items: [
        ['Document Object Model (DOM)', '#ui-motion', function () { return 'Document' in global && 'querySelector' in document; }],
        ['Device Memory API', '#overview', function () { return 'deviceMemory' in navigator; }],
        ['Device orientation events', '#graphics-ai', function () { return 'DeviceOrientationEvent' in global; }],
        ['Device Posture API', '#ui-motion', function () { return 'devicePosture' in navigator; }],
        ['Document Picture-in-Picture API', '#network-media', function () { return 'documentPictureInPicture' in global; }]
      ]
    },
    {
      group: 'E — Editing, Encoding & Media DRM',
      letter: 'E',
      items: [
        ['EditContext API', '#ui-motion', function () { return 'EditContext' in global; }],
        ['Encoding API', '#network-media', function () { return 'TextEncoder' in global && 'TextDecoder' in global; }],
        ['Encrypted Media Extensions API', '#network-media', function () { return 'requestMediaKeySystemAccess' in navigator; }],
        ['EyeDropper API', '#ui-motion', function () { return 'EyeDropper' in global; }]
      ]
    },
    {
      group: 'F — Identity, Fetch & Files',
      letter: 'F',
      items: [
        ['Federated Credential Management (FedCM) API', '#storage-security', function () { return 'IdentityCredential' in global; }],
        ['Fenced Frame API', '#storage-security', function () { return 'HTMLFencedFrameElement' in global; }],
        ['Fetch API', '#network-media', function () { return 'fetch' in global; }],
        ['File API', '#storage-security', function () { return 'File' in global && 'FileReader' in global; }],
        ['File System API', '#storage-security', function () { return Boolean(navigator.storage && navigator.storage.getDirectory); }],
        ['File and Directory Entries API', '#storage-security', function () { return 'webkitGetAsEntry' in (global.DataTransferItem ? DataTransferItem.prototype : {}); }],
        ['Force Touch events', '#ui-motion', function () { return 'ontouchforcechange' in global; }],
        ['Fullscreen API', '#storage-security', function () { return 'fullscreenEnabled' in document; }]
      ]
    },
    {
      group: 'G — Input, Location & Geometry',
      letter: 'G',
      items: [
        ['Gamepad API', '#graphics-ai', function () { return 'getGamepads' in navigator; }],
        ['Geolocation API', '#storage-security', function () { return 'geolocation' in navigator; }],
        ['Geometry interfaces', '#graphics-ai', function () { return 'DOMMatrix' in global && 'DOMPoint' in global; }]
      ]
    },
    {
      group: 'H — HTML, Security & History',
      letter: 'H',
      items: [
        ['HTML DOM API', '#ui-motion', function () { return 'HTMLElement' in global; }],
        ['HTML Drag and Drop API', '#ui-motion', function () { return 'draggable' in document.createElement('div'); }],
        ['HTML Sanitizer API', '#storage-security', function () { return 'Sanitizer' in global || hasProto(Element, 'setHTML'); }],
        ['History API', '#routing', function () { return 'history' in global && typeof history.pushState === 'function'; }],
        ['Houdini APIs', '#ui-motion', function () { return Boolean(global.CSS && ('registerProperty' in global.CSS || 'paintWorklet' in global.CSS)); }]
      ]
    },
    {
      group: 'I — Storage, Observers & Commands',
      letter: 'I',
      items: [
        ['Idle Detection API', '#storage-security', function () { return 'IdleDetector' in global; }],
        ['IndexedDB API', '#storage-security', function () { return 'indexedDB' in global; }],
        ['Ink API', '#ui-motion', function () { return 'ink' in navigator; }],
        ['InputDeviceCapabilities API', '#ui-motion', function () { return 'InputDeviceCapabilities' in global; }],
        ['Insertable Streams for MediaStreamTrack API', '#network-media', function () { return 'MediaStreamTrackProcessor' in global; }],
        ['Intersection Observer API', '#storage-security', function () { return 'IntersectionObserver' in global; }],
        ['Invoker Commands API', '#ui-motion', function () { return hasProto(HTMLButtonElement, 'commandForElement'); }]
      ]
    },
    {
      group: 'J — Profiling',
      letter: 'J',
      items: [
        ['JS Self-Profiling API', '#overview', function () { return 'Profiler' in global; }]
      ]
    },
    {
      group: 'K — Input Devices',
      letter: 'K',
      items: [
        ['Keyboard API', '#ui-motion', function () { return 'keyboard' in navigator; }]
      ]
    },
    {
      group: 'L — App Launch & Fonts',
      letter: 'L',
      items: [
        ['Launch Handler API', '#storage-security', function () { return 'launchQueue' in global; }],
        ['Local Font Access API', '#ui-motion', function () { return 'queryLocalFonts' in global; }]
      ]
    },
    {
      group: 'M — Media Capture & Playback',
      letter: 'M',
      items: [
        ['MediaStream Image Capture API', '#network-media', function () { return 'ImageCapture' in global; }],
        ['Media Capabilities API', '#network-media', function () { return 'mediaCapabilities' in navigator; }],
        ['Media Capture and Streams API (Media Stream)', '#network-media', function () { return 'mediaDevices' in navigator; }],
        ['Media Session API', '#network-media', function () { return 'mediaSession' in navigator; }],
        ['Media Source API', '#network-media', function () { return 'MediaSource' in global; }],
        ['MediaStream Recording API', '#network-media', function () { return 'MediaRecorder' in global; }]
      ]
    },
    {
      group: 'N — Navigation, Network & Alerts',
      letter: 'N',
      items: [
        ['Navigation API', '#routing', function () { return 'navigation' in global; }],
        ['Network Information API', '#network-media', function () { return 'connection' in navigator; }],
        ['Notifications API', '#storage-security', function () { return 'Notification' in global; }]
      ]
    },
    {
      group: 'O — Reactive Streams',
      letter: 'O',
      items: [
        ['Observable API', '#network-media', function () { return 'Observable' in global; }]
      ]
    },
    {
      group: 'P — Payments, Perf, Popovers & Push',
      letter: 'P',
      items: [
        ['Payment Request API', '#storage-security', function () { return 'PaymentRequest' in global; }],
        ['Performance APIs', '#overview', function () { return 'performance' in global && 'PerformanceObserver' in global; }],
        ['Permissions API', '#storage-security', function () { return 'permissions' in navigator; }],
        ['Picture-in-Picture API', '#network-media', function () { return 'pictureInPictureEnabled' in document; }],
        ['Pointer events', '#ui-motion', function () { return 'PointerEvent' in global; }],
        ['Pointer Lock API', '#graphics-ai', function () { return 'pointerLockElement' in document; }],
        ['Popover API', '#ui-motion', function () { return hasProto(HTMLElement, 'popover'); }],
        ['Page Visibility API', '#storage-security', function () { return 'visibilityState' in document; }],
        ['Presentation API', '#network-media', function () { return 'presentation' in navigator; }],
        ['Prioritized Task Scheduling API', '#network-media', function () { return 'scheduler' in global; }],
        ['Private State Token API', '#storage-security', function () { return 'hasPrivateToken' in document; }],
        ['Prompt API', '#graphics-ai', function () { return Boolean('LanguageModel' in global || (global.ai && global.ai.languageModel)); }],
        ['Push API', '#storage-security', function () { return 'PushManager' in global; }]
      ]
    },
    {
      group: 'R — Casting, Reporting & Layout',
      letter: 'R',
      items: [
        ['Remote Playback API', '#network-media', function () { return hasProto(HTMLMediaElement, 'remote'); }],
        ['Reporting API', '#network-media', function () { return 'ReportingObserver' in global; }],
        ['Resize Observer API', '#storage-security', function () { return 'ResizeObserver' in global; }]
      ]
    },
    {
      group: 'S — Screen, Sensors, Storage & Streams',
      letter: 'S',
      items: [
        ['SVG API', '#ui-motion', function () { return 'SVGElement' in global; }],
        ['Screen Capture API', '#network-media', function () { return Boolean(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia); }],
        ['Screen Orientation API', '#storage-security', function () { return Boolean(global.screen && global.screen.orientation); }],
        ['Screen Wake Lock API', '#storage-security', function () { return 'wakeLock' in navigator; }],
        ['Selection API', '#ui-motion', function () { return typeof global.getSelection === 'function'; }],
        ['Sensor APIs', '#graphics-ai', function () { return 'Sensor' in global || 'Accelerometer' in global; }],
        ['Server-sent events', '#network-media', function () { return 'EventSource' in global; }],
        ['Service Worker API', '#storage-security', function () { return 'serviceWorker' in navigator; }],
        ['Shared Storage API', '#storage-security', function () { return 'sharedStorage' in global; }],
        ['Speculation Rules API', '#routing', function () { return Boolean(global.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')); }],
        ['Storage API', '#storage-security', function () { return 'storage' in navigator; }],
        ['Storage Access API', '#storage-security', function () { return 'hasStorageAccess' in document; }],
        ['Streams API', '#network-media', function () { return 'ReadableStream' in global && 'TransformStream' in global; }],
        ['Summarizer API', '#graphics-ai', function () { return Boolean('Summarizer' in global || (global.ai && global.ai.summarizer)); }]
      ]
    },
    {
      group: 'T — Privacy, Touch & Translation',
      letter: 'T',
      items: [
        ['Topics API', '#storage-security', function () { return 'browsingTopics' in document; }],
        ['Touch events', '#ui-motion', function () { return 'TouchEvent' in global || navigator.maxTouchPoints > 0; }],
        ['Translator and Language Detector APIs', '#graphics-ai', function () { return Boolean('Translator' in global || 'LanguageDetector' in global || (global.ai && global.ai.translator)); }],
        ['Trusted Types API', '#storage-security', function () { return 'trustedTypes' in global; }]
      ]
    },
    {
      group: 'U — UI, URLs & Client Hints',
      letter: 'U',
      items: [
        ['UI Events', '#ui-motion', function () { return 'UIEvent' in global; }],
        ['URL API', '#network-media', function () { return 'URL' in global && 'URLSearchParams' in global; }],
        ['URL Fragment Text Directives', '#routing', function () { return 'fragmentDirective' in document; }],
        ['URL Pattern API', '#network-media', function () { return 'URLPattern' in global; }],
        ['User Preferences API', '#overview', function () { return Boolean(global.navigator && navigator.preferences); }],
        ['User-Agent Client Hints API', '#overview', function () { return 'userAgentData' in navigator; }]
      ]
    },
    {
      group: 'V — Haptics, Transitions & Viewports',
      letter: 'V',
      items: [
        ['Vibration API', '#storage-security', function () { return 'vibrate' in navigator; }],
        ['View Transition API', '#routing', function () { return typeof document.startViewTransition === 'function'; }],
        ['Viewport Segments API', '#ui-motion', function () { return 'segments' in (global.visualViewport || {}); }],
        ['VirtualKeyboard API', '#ui-motion', function () { return 'virtualKeyboard' in navigator; }]
      ]
    },
    {
      group: 'W — Hardware, Graphics, Auth, Real-Time & Windows',
      letter: 'W',
      items: [
        ['Web Bluetooth API', '#graphics-ai', function () { return 'bluetooth' in navigator; }],
        ['Web Periodic Background Synchronization API', '#storage-security', function () { return 'PeriodicSyncManager' in global; }],
        ['Web Animations API', '#ui-motion', function () { return hasProto(Element, 'animate'); }],
        ['Web Audio API', '#ui-motion', function () { return 'AudioContext' in global || 'webkitAudioContext' in global; }],
        ['Web Authentication API', '#storage-security', function () { return 'PublicKeyCredential' in global; }],
        ['Web Speech API', '#graphics-ai', function () { return 'speechSynthesis' in global || 'SpeechRecognition' in global || 'webkitSpeechRecognition' in global; }],
        ['Web Storage API', '#storage-security', function () { return 'localStorage' in global && 'sessionStorage' in global; }],
        ['Web Workers API', '#network-media', function () { return 'Worker' in global; }],
        ['Web-based Payment Handler API', '#storage-security', function () { return 'PaymentManager' in global; }],
        ['WebCodecs API', '#network-media', function () { return 'VideoEncoder' in global && 'VideoDecoder' in global; }],
        ['WebGL: 2D and 3D graphics for the web', '#graphics-ai', function () { return 'WebGL2RenderingContext' in global || 'WebGLRenderingContext' in global; }],
        ['WebGPU API', '#graphics-ai', function () { return 'gpu' in navigator; }],
        ['WebHID API', '#graphics-ai', function () { return 'hid' in navigator; }],
        ['WebOTP API', '#storage-security', function () { return 'OTPCredential' in global; }],
        ['WebRTC API', '#network-media', function () { return 'RTCPeerConnection' in global; }],
        ['WebSocket API (WebSockets)', '#network-media', function () { return 'WebSocket' in global; }],
        ['WebTransport API', '#network-media', function () { return 'WebTransport' in global; }],
        ['WebUSB API', '#graphics-ai', function () { return 'usb' in navigator; }],
        ['WebVR API', '#graphics-ai', function () { return 'getVRDisplays' in navigator; }],
        ['Web Components', '#ui-motion', function () { return 'customElements' in global && 'attachShadow' in Element.prototype; }],
        ['Web Crypto API', '#storage-security', function () { return Boolean(global.crypto && global.crypto.subtle); }],
        ['Web Locks API', '#network-media', function () { return 'locks' in navigator; }],
        ['Web MIDI API', '#graphics-ai', function () { return 'requestMIDIAccess' in navigator; }],
        ['Web NFC API', '#graphics-ai', function () { return 'NDEFReader' in global; }],
        ['Web Serial API', '#graphics-ai', function () { return 'serial' in navigator; }],
        ['Web Share API', '#storage-security', function () { return 'share' in navigator; }],
        ['WebVTT API', '#network-media', function () { return 'VTTCue' in global; }],
        ['WebXR Device API', '#graphics-ai', function () { return 'xr' in navigator; }],
        ['Window Controls Overlay API', '#storage-security', function () { return 'windowControlsOverlay' in navigator; }],
        ['Window Management API', '#ui-motion', function () { return 'getScreenDetails' in global; }]
      ]
    },
    {
      group: 'X — Legacy Network Transport',
      letter: 'X',
      items: [
        ['XMLHttpRequest API', '#network-media', function () { return 'XMLHttpRequest' in global; }]
      ]
    }
  ];

  var flat = [];
  RAW_GROUPS.forEach(function (grp) {
    grp.items.forEach(function (entry) {
      var supported = false;
      try { supported = Boolean(entry[2]()); } catch (e) { supported = false; }
      flat.push({
        name: entry[0],
        group: grp.group,
        letter: grp.letter,
        section: entry[1],
        supported: supported,
        cssScrollDriven: hasCSS('animation-timeline', 'scroll()')
      });
    });
  });

  global.MdnApiInventory = {
    groups: RAW_GROUPS,
    items: flat
  };
})(window);
