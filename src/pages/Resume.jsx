import React, { Component, Suspense, lazy } from "react";
import { Container, Row, Button } from "react-bootstrap";
import { AiOutlineDownload } from "react-icons/ai";

import Seo from "../seo/Seo";
import { useLanguage } from "../context/LanguageContext";
import pdf from "../assets/Lao-Thomorn-CV.pdf";

const PdfViewer = lazy(() => import("../components/Resume/PdfViewer"));

// If the preview cannot start (old browser, blocked script), show the normal
// "could not load" text instead of a blank page. The download button below
// keeps working either way.
class PreviewBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const Resume = () => {
  const { t } = useLanguage();
  const loading = t("resume.loading");
  const error = t("resume.loadError");

  return (
    <Container fluid className="resume-section">
      <Seo route="resume" />

      <Row className="resume justify-content-center g-0">
        <PreviewBoundary fallback={<div>{error}</div>}>
          <Suspense fallback={<div>{loading}</div>}>
            <PdfViewer file={pdf} loading={loading} error={error} />
          </Suspense>
        </PreviewBoundary>
      </Row>

      <Row className="g-0 justify-content-center">
        <Button
          variant="primary"
          href={pdf}
          target="_blank"
          rel="noopener noreferrer"
          style={{ maxWidth: 250 }}
        >
          <AiOutlineDownload /> &nbsp;{t("resume.downloadButton")}
        </Button>
      </Row>
    </Container>
  );
};

export default Resume;
