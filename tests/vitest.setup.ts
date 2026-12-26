if (typeof window !== "undefined") {
  // happy-dom has no layout engine, so match jsdom by omitting IntersectionObserver
  // unless an individual test explicitly installs a mock.
  Object.defineProperty(globalThis, "IntersectionObserver", {
    value: undefined,
    writable: true,
    configurable: true,
  })
}
