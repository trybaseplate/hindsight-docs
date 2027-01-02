// Plays a silent looping video while it's on screen. Readers who ask for less motion get a still image and can press play.
export const Animation = ({ children, caption }) => {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current?.querySelector("video");
    if (!video) return;
    video.muted = true;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stoppedByReader = false;
    let stoppedByPage = false;

    const onPause = () => {
      if (!stoppedByPage) stoppedByReader = true;
      stoppedByPage = false;
    };
    const onPlay = () => { stoppedByReader = false; };
    const stop = () => {
      if (video.paused) return;
      stoppedByPage = true;
      video.pause();
    };
    const onMotionChange = () => { if (reduced.matches) stop(); };

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
      else if (!reduced.matches && !stoppedByReader) video.play().catch(() => {});
    }, { threshold: 0.4 });

    video.addEventListener("pause", onPause);
    video.addEventListener("play", onPlay);
    reduced.addEventListener("change", onMotionChange);
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.removeEventListener("pause", onPause);
      video.removeEventListener("play", onPlay);
      reduced.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <figure ref={ref} className="not-prose my-6">
      {children}
      <figcaption className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">{caption}</figcaption>
    </figure>
  );
};
