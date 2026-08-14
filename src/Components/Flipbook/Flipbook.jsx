import "./flipbook.css";
import * as pdfjsLib from "pdfjs-dist";
import workerSrc from "pdfjs-dist/build/pdf.worker.mjs?url";
import HTMLFlipBook from "react-pageflip";
import { useEffect, useRef, useState } from "react";
import FlipbookControls from "./FlipbookControls";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

function Flipbook({
  initialFile,
  initialFileUrl,
  showCover = true,
  showShadow = true,
  flipSpeed = 800,
}){
  const [pdfFile, setPdfFile] = useState(null);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);

  const flipbookRef = useRef(null);
  const flipbookContainerRef = useRef(null);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please select a PDF file.");
      return;
    }

    setPdfFile(file);
    setLoading(true);
    setPages([]);
    setCurrentPage(1);

    try {
      const arrayBuffer = await file.arrayBuffer();

      const pdf = await pdfjsLib.getDocument({
        data: arrayBuffer,
      }).promise;

      const renderedPages = [];

      for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
      ) {
        const page = await pdf.getPage(pageNumber);

        const viewport = page.getViewport({
          scale: 1.5,
        });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvasContext: context,
          viewport,
        }).promise;

        renderedPages.push(canvas.toDataURL("image/jpeg", 0.9));
      }

      setPages(renderedPages);
    } catch (error) {
      console.error("PDF loading error:", error);
      alert("Something went wrong while loading the PDF.");
    } finally {
      setLoading(false);
    }
  };

const handleNext = () => {
  if (!flipbookRef.current) return;

  flipbookRef.current.pageFlip().flipNext();
};

const handlePrevious = () => {
  if (!flipbookRef.current) return;

  flipbookRef.current.pageFlip().flipPrev();
};

  const handleZoomIn = () => {
    setZoom((current) => Math.min(current + 0.1, 1.5));
  };

  const handleZoomOut = () => {
    setZoom((current) => Math.max(current - 0.1, 0.7));
  };

  const handleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await flipbookContainerRef.current?.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  const handleFlip = (event) => {
    setCurrentPage(event.data + 1);
  };

 useEffect(() => {
  const processPdf = async () => {
    if (!initialFile && !initialFileUrl) {
      return;
    }

    setLoading(true);
    setPages([]);

    try {
      let loadingTask;

      if (initialFile) {
        // Local File selected from the uploader
        const arrayBuffer = await initialFile.arrayBuffer();

        loadingTask = pdfjsLib.getDocument({
          data: arrayBuffer,
        });
      } else {
        // PDF stored in Supabase Storage
        loadingTask = pdfjsLib.getDocument({
          url: initialFileUrl,
        });
      }

      const pdf = await loadingTask.promise;

      const renderedPages = [];

      for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
      ) {
        const page = await pdf.getPage(pageNumber);

        const viewport = page.getViewport({
          scale: 1.5,
        });

        const canvas = document.createElement("canvas");

        const context = canvas.getContext("2d");

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvasContext: context,
          viewport,
        }).promise;

        renderedPages.push(
          canvas.toDataURL(
            "image/jpeg",
            0.9
          )
        );
      }

      setPages(renderedPages);

    } catch (error) {
      console.error(
        "PDF loading error:",
        error
      );

      alert(
        "Something went wrong while loading the PDF."
      );

    } finally {
      setLoading(false);
    }
  };

  processPdf();
}, [initialFile, initialFileUrl]);

  return (
    <div
      className="flipbook-container"
      ref={flipbookContainerRef}
    >
      {!pdfFile && (
        <div className="upload-section">
          <h2>Upload your PDF</h2>

        </div>
      )}

      {loading && (
        <div className="loading">
          <p>Processing your PDF...</p>
        </div>
      )}

      {!loading && pages.length > 0 && (
        <div className="reader">
          <div
            className="flipbook-wrapper"
            style={{
              transform: `scale(${zoom})`,
            }}
          >
            <HTMLFlipBook
            ref={flipbookRef}
            width={500}
            height={700}
            size="stretch"
            minWidth={300}
            maxWidth={1000}
            minHeight={400}
            maxHeight={800}
            showCover={showCover}
            usePortrait={false}
            drawShadow={showShadow}
            flippingTime={flipSpeed}
            mobileScrollSupport={true}
            onFlip={(event) => {
            setCurrentPage(event.data + 1);
            }}
            className="flipbook"
            >
              {pages.map((page, index) => (
                <div
                  className="page"
                  key={index}
                >
                  <img
                    src={page}
                    alt={`Page ${index + 1}`}
                  />
                </div>
              ))}
            </HTMLFlipBook>
          </div>

          <FlipbookControls
            currentPage={currentPage}
            totalPages={pages.length}
            onPrevious={handlePrevious}
            onNext={handleNext}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onFullscreen={handleFullscreen}
            />
        </div>
      )}
    </div>
  );
}

export default Flipbook;