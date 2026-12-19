// Countdown with an injectable clock so it can be tested without waiting.
export function createCountdown({
  ms,
  onTick,
  onEnd,
  now = () => Date.now(),
  every = 100,
  setTimer = setInterval,
  clearTimer = clearInterval,
}) {
  let deadline = null;
  let handle = null;

  const remaining = () => (deadline == null ? ms : Math.max(0, deadline - now()));

  function tick() {
    const left = remaining();
    onTick(left);
    if (left <= 0) {
      stop();
      onEnd();
    }
  }

  function start() {
    stop();
    deadline = now() + ms;
    onTick(ms);
    handle = setTimer(tick, every);
  }

  function stop() {
    if (handle != null) {
      clearTimer(handle);
      handle = null;
    }
  }

  return { start, stop, remaining };
}
