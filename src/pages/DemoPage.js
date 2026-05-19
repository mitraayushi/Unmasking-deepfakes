import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Client } from "@gradio/client";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const FILE_INPUT_ID = "demo-file-input";

function getScoreClass(score) {
  if (score < 30) return "score--low";
  if (score <= 60) return "score--mid";
  return "score--high";
}

async function analyzeImage(file) {
  const client = await Client.connect("chandreyee04/unmasking_deepfakes");
  const result = await client.predict("/predict", {
    image: file,
  });
  console.log("Full API result:", result);
  console.log("result.data:", result.data);
  const prediction = Array.isArray(result.data) ? result.data[0] : result.data;
  return prediction;
}

function DemoPage() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [animatedConfidence, setAnimatedConfidence] = useState(0);

  const clearPreview = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
  }, [previewUrl]);

  const handleFiles = useCallback(
    (fileList) => {
      const next = fileList?.[0];
      if (!next || !next.type.startsWith("image/")) return;
      clearPreview();
      setFile(next);
      setPreviewUrl(URL.createObjectURL(next));
      setResult(null);
      setError("");
    },
    [clearPreview]
  );

  const onInputChange = (e) => {
    handleFiles(e.target.files);
  };

  const onDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const openPicker = () => inputRef.current?.click();

  const analyze = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    setError("");

    try {
      const prediction = await analyzeImage(file);
      console.log("Prediction object:", prediction);
      console.log("Label:", prediction?.label);

      if (!prediction || !prediction.label) {
        throw new Error("API response did not include prediction data.");
      }
      const fakeProbability = Math.max(
        0,
        Math.min(100, Number(prediction.fake_probability) || 0)
      );
      const realProbability = Math.max(
        0,
        Math.min(100, Number(prediction.real_probability) || 0)
      );
      const confidence = Math.max(
        0,
        Math.min(100, Number(prediction.confidence) || 0)
      );
      const heatmapBase64 = String(prediction.heatmap_base64 || "").replace(
        /^data:image\/\w+;base64,/,
        ""
      );
      const explanation = String(prediction.explanation || "").trim();
      const imageType = String(prediction.image_type || "").trim();
      const overallForgeryScore = Math.max(
        0,
        Math.min(100, Number(prediction.overall_forgery_score) || 0)
      );
      const summary = String(prediction.summary || "").trim();
      const breakdown = Array.isArray(prediction.breakdown)
        ? prediction.breakdown
            .map((item) => ({
              category: String(item?.category || "").trim(),
              score: Math.max(0, Math.min(100, Number(item?.score) || 0)),
              explanation: String(item?.explanation || "").trim(),
            }))
            .filter((item) => item.category)
        : [];

      setResult({
        label: prediction.label,
        confidence,
        fakeProbability,
        realProbability,
        heatmapBase64,
        explanation,
        imageType,
        overallForgeryScore,
        summary,
        breakdown,
      });
    } catch (err) {
      setError(err.message || "Something went wrong during analysis.");
    } finally {
      setLoading(false);
    }
  };

  const zoneClass =
    "upload-zone" + (previewUrl ? " upload-zone--has-file" : "");

  const confidenceValue = useMemo(() => {
    if (!result) return 0;
    return result.confidence;
  }, [result]);

  const showHeatmap = Boolean(
    result && result.label !== "REAL" && result.heatmapBase64
  );
  const showExplanation = Boolean(
    result && result.label !== "REAL" && result.explanation
  );
  // const showDetectionReport = Boolean(result?.breakdown?.length);
  const showDetectionReport = Boolean(
    result && result.label !== "REAL" && result?.breakdown?.length
  );

  useEffect(() => {
    if (!result) {
      setAnimatedConfidence(0);
      return;
    }

    setAnimatedConfidence(0);
    const frameId = requestAnimationFrame(() => {
      setAnimatedConfidence(confidenceValue);
    });

    return () => cancelAnimationFrame(frameId);
  }, [result, confidenceValue]);

  return (
    <div className="demo-page">
      <Navbar />
      <main className="demo-main">
        <header className="demo-header">
          <h1>Demo</h1>
          <p>
            Upload a face image and analyze it with your Hugging Face Space.
          </p>
        </header>

        <input
          id={FILE_INPUT_ID}
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          onChange={onInputChange}
          className="sr-only"
          tabIndex={-1}
        />

        <div
          className={zoneClass}
          onDrop={onDrop}
          onDragOver={onDragOver}
          role="presentation"
        >
          {previewUrl ? (
            <div className="upload-zone__label">
              <img
                src={previewUrl}
                alt="Selected file preview"
                className="upload-preview"
              />
              <p className="upload-zone__title">Image ready</p>
              <p className="upload-zone__hint">
                Run analysis or replace the image below.
              </p>
            </div>
          ) : (
            <label className="upload-zone__label" htmlFor={FILE_INPUT_ID}>
              <div className="upload-zone__icon" aria-hidden="true">
                📷
              </div>
              <p className="upload-zone__title">Drop an image here</p>
              <p className="upload-zone__hint">
                or click to browse — JPG, PNG, WebP, GIF
              </p>
            </label>
          )}
        </div>

        {previewUrl && (
          <div style={{ marginTop: "0.75rem", textAlign: "center" }}>
            <button
              type="button"
              className="btn btn--ghost"
              style={{ fontSize: "0.9rem", padding: "0.5rem 1rem" }}
              onClick={openPicker}
            >
              Replace image
            </button>
          </div>
        )}

        <div className="demo-actions">
          <button
            type="button"
            className="btn btn--primary btn--analyze"
            onClick={analyze}
            disabled={!file || loading}
          >
            {loading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Analyzing…
              </>
            ) : (
              "Analyze"
            )}
          </button>
          {!file && (
            <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
              Select an image to enable analysis.
            </span>
          )}
        </div>
        {error && (
          <p className="demo-error" role="alert">
            {error}
          </p>
        )}

        <section
          className={`results ${result ? "" : "results--hidden"}`}
          aria-live="polite"
          aria-atomic="true"
        >
          {result && (
            <>
              <h2 className="results__title">Result</h2>
              <div className="result-row">
                <span
                  className={`result-label ${
                    result.label === "REAL"
                      ? "result-label--real"
                      : "result-label--fake"
                  }`}
                >
                  {result.label}
                </span>
                <span
                  className={`result-indicator ${
                    result.label === "REAL"
                      ? "result-indicator--real"
                      : "result-indicator--fake"
                  }`}
                >
                  {result.label === "REAL" ? "Authentic signal" : "Deepfake detected"}
                </span>
              </div>

              <div className="confidence-gauge" aria-label="Model confidence gauge">
                <svg
                  className="confidence-gauge__svg"
                  viewBox="0 0 240 180"
                  role="img"
                  aria-hidden="true"
                >
                  <path
                    className="confidence-gauge__track"
                    d="M 20 120 A 100 100 0 0 1 220 120"
                    pathLength="100"
                  />
                  <path
                    className={`confidence-gauge__value ${
                      result.label === "REAL"
                        ? "confidence-gauge__value--real"
                        : "confidence-gauge__value--fake"
                    }`}
                    d="M 20 120 A 100 100 0 0 1 220 120"
                    pathLength="100"
                    style={{
                      strokeDasharray: 100,
                      strokeDashoffset: 100 - animatedConfidence,
                    }}
                  />
                </svg>
                <div className="confidence-gauge__center">
                  <strong>{confidenceValue.toFixed(1)}%</strong>
                  <span>confidence</span>
                </div>
              </div>

            {showHeatmap && (
              <div className="analysis-images">
                <figure className="analysis-card">
                  <img
                    src={previewUrl}
                    alt="Uploaded face"
                    className="analysis-card__image"
                  />
                  <figcaption>Original image</figcaption>
                </figure>
                <figure className="analysis-card">
                  <img
                    src={`data:image/png;base64,${result.heatmapBase64}`}
                    alt="AI heatmap highlighting suspicious regions"
                    className="analysis-card__image"
                  />
                  <figcaption>Regions flagged by AI</figcaption>
                </figure>
              </div>
            )}

            {result && result.label === "REAL" && (
              <div className="analysis-images analysis-images--centered">
                <figure className="analysis-card">
                  <img
                    src={previewUrl}
                    alt="Uploaded face"
                    className="analysis-card__image"
                  />
                  <figcaption>Uploaded image</figcaption>
                </figure>
              </div>
            )}

              {showExplanation && (
                <section className="analysis-explanation" aria-label="AI Analysis">
                  <p className="analysis-explanation__label">What the model saw</p>
                  <p className="analysis-explanation__text">{result.explanation}</p>
                </section>
              )}

              {showDetectionReport && (
                <section className="detection-report" aria-label="Detection Report">
                  <h3 className="detection-report__title">Detection Report</h3>

                  {result.imageType && (
                    <p className="detection-report__meta">
                      <span>Image Type:</span> {result.imageType}
                    </p>
                  )}

                  <div className="detection-report__overall">
                    <span className="detection-report__overall-label">
                      Overall Forgery Score
                    </span>
                    <strong
                      className={`detection-report__overall-score ${getScoreClass(
                        result.overallForgeryScore
                      )}`}
                    >
                      {result.overallForgeryScore.toFixed(0)}%
                    </strong>
                  </div>

                  {result.summary && (
                    <p className="detection-report__summary">{result.summary}</p>
                  )}

                  <h4 className="detection-report__breakdown-title">
                    Detailed Breakdown
                  </h4>

                  <div className="detection-breakdown">
                    {[...result.breakdown]
                      .sort((a, b) => {
                        if (a.category === "Overall Image Fidelity") return 1;
                        if (b.category === "Overall Image Fidelity") return -1;
                        return b.score - a.score;
                      })
                      .map((item, index) => (
                      <article className="detection-breakdown__item" key={`${item.category}-${index}`}>
                        <div className="detection-breakdown__row">
                          <p className="detection-breakdown__category">{item.category}</p>
                          <p
                            className={`detection-breakdown__score ${getScoreClass(
                              item.score
                            )}`}
                          >
                            {item.score.toFixed(0)}%
                          </p>
                        </div>
                        {item.explanation && (
                          <p className="detection-breakdown__explanation">
                            {item.explanation}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default DemoPage;
