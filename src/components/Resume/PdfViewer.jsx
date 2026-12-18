import React, { useState, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

// The on-page CV preview. Kept in its own file so pages/Resume.jsx can load
// it lazily: PDF.js is big and needs a recent browser, and the Resume page
// (with its download button) must still work if this part cannot load.
const PdfViewer = ({ file, loading, error }) => {
  const [width, setWidth] = useState(1200);
  const [numPages, setNumPages] = useState(0);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <Document
      file={file}
      onLoadSuccess={({ numPages: n }) => setNumPages(n)}
      loading={loading}
      error={error}
      className="d-flex flex-column align-items-center"
    >
      {Array.from({ length: numPages }, (_, i) => (
        <Page
          key={i}
          pageNumber={i + 1}
          scale={width > 786 ? 1.7 : 0.6}
          className="mb-4"
        />
      ))}
    </Document>
  );
};

export default PdfViewer;
