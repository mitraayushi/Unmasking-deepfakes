import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function LandingPage() {
  const [sliderPos, setSliderPos] = useState(0);
  const containerRef = useRef(null);
  const isDragging = useRef(false);
  const animationFrameRef = useRef(null);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e) => {
    if (!containerRef.current) return;
    if (!isDragging.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  };

  const handlePointerDown = (e) => {
    isDragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

  const handlePointerLeave = () => {
    isDragging.current = false;
  };

  const animateSliderTo = (target, durationMs, onDone) => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    const start = performance.now();
    const from = sliderPos;
    setIsAnimating(true);

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setSliderPos(from + (target - from) * eased);
      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(step);
      } else {
        animationFrameRef.current = null;
        setIsAnimating(false);
        onDone();
      }
    };

    animationFrameRef.current = requestAnimationFrame(step);
  };

  const handleRevealClick = () => {
    if (isAnimating) return;
    if (sliderPos < 95) {
      animateSliderTo(100, 1500, () => {});
      return;
    }
    animateSliderTo(0, 1000, () => {});
  };

  return (
    <div className="landing">
      <Navbar />
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__bg" aria-hidden="true" />
        <div className="hero__inner">
          <span className="hero__badge">AI-powered analysis</span>
          <h1 id="hero-title" className="hero__title">
            Deepfake Detector
          </h1>
          <p className="hero__subtitle">
            Upload an image and get an instant authenticity assessment. Our
            model helps you spot synthetic or manipulated faces—useful for
            media verification and digital literacy.
          </p>
          <div className="hero__actions">
            <Link to="/demo" className="btn btn--primary">
              Try Demo
            </Link>
            <a href="#how-it-works" className="btn btn--ghost">
              How it works
            </a>
          </div>
        </div>
      </section>

      <section
        id="real-vs-fake"
        className="section"
        aria-labelledby="compare-title"
        style={{
          background: "var(--bg-surface)",
          borderTop: "1px solid var(--border-subtle)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div style={{ maxWidth: "720px", margin: "0 auto", textAlign: "center" }}>
            <h2 id="compare-title" className="compare__title">
              Real vs Deepfake
            </h2>
            <p className="compare__subtitle">Drag the slider to compare.</p>
            <div
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerLeave}
              style={{
                position: "relative",
                width: "100%",
                maxWidth: "720px",
                aspectRatio: "4/3",
                overflow: "hidden",
                margin: "2rem auto 0",
                borderRadius: "12px",
                cursor: "col-resize",
                userSelect: "none",
                boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
              }}
            >
            {/* REAL image — base layer, always fully visible */}
            <img
              src="https://i.ytimg.com/vi/pW7TbJJMVak/maxresdefault.jpg"
              alt="Real"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center top",
                pointerEvents: "none",
              }}
            />

            {/* FAKE image — top layer, clipped from right */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: `${100 - sliderPos}%`,
                  height: "100%",
                  overflow: "hidden",
                }}
              >
                <img
                  src="https://images.hothardware.com/contentimages/newsitem/47070/content/DeepFake.jpg"
                  alt="Deepfake"
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: "640px",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center top",
                    pointerEvents: "none",
                  }}
                />
              </div>

            {sliderPos < 5 && !isAnimating && (
              <div className="compare__hint">← drag or click Reveal</div>
            )}

            {/* Divider line */}
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${sliderPos}%`,
                width: "3px",
                background: "#fff",
                transform: "translateX(-50%)",
                pointerEvents: "none",
              }}
            />

            {/* Handle */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: `${sliderPos}%`,
                transform: "translate(-50%, -50%)",
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                background: "#fff",
                boxShadow: "0 2px 12px rgba(0,0,0,0.4)",
                display: "grid",
                placeItems: "center",
                fontSize: "0.9rem",
                pointerEvents: "none",
              }}
            >
              <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                <span style={{ fontSize: "0.75rem", color: "#666" }}>◀</span>
                <span style={{ fontSize: "0.75rem", color: "#666" }}>▶</span>
              </div>
            </div>

              {/* Labels removed by request */}
            </div>
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleRevealClick}
              disabled={isAnimating}
              style={{ display: "block", margin: "1rem auto 0" }}
            >
              {isAnimating
                ? "Revealing..."
                : sliderPos >= 95
                ? "↺ Reset"
                : "▶ Reveal Real Image"}
            </button>
        </div>
      </section>

      <section
        id="how-it-works"
        className="section"
        aria-labelledby="how-title"
        style={{ background: "var(--bg-deep)" }}
      >
        <div className="hero__bg" aria-hidden="true" />
        <div className="section__inner">
          <h2 id="how-title" className="section__title">
            How it works
          </h2>
          <p className="section__lead">
            Three simple steps from upload to a clear verdict you can trust for
            a first-pass check.
          </p>
          <div className="steps">
            <article className="step">
              <div className="step__num">1</div>
              <h3 className="step__heading">Upload your image</h3>
              <p className="step__text">
                Drop a file or pick one from your device. We support common
                formats like JPEG and PNG for quick analysis.
              </p>
            </article>
            <article className="step">
              <div className="step__num">2</div>
              <h3 className="step__heading">Analyze with AI</h3>
              <p className="step__text">
                Our pipeline inspects facial cues and generation artifacts to
                estimate whether the image is authentic or synthetic.
              </p>
            </article>
            <article className="step">
              <div className="step__num">3</div>
              <h3 className="step__heading">Review the verdict</h3>
              <p className="step__text">
                See a REAL or FAKE label with a confidence score so you can
                decide on next steps for your workflow.
              </p>
            </article>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default LandingPage;
