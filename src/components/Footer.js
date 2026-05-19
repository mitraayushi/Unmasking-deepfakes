import { Link } from "react-router-dom";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="footer__inner">
        <p className="footer__copy">
          © {year} Unmasking DeepFakes - Deepfake Detector. Built for research and awareness.
        </p>
        <div className="footer__links">
          <Link to="/#how-it-works">How it works</Link>
          <Link to="/demo">Try demo</Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
