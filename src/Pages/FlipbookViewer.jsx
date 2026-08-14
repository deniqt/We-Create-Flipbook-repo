import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { supabase } from "../Library/supabase";
import Flipbook from "../Components/Flipbook/Flipbook";

import "./flipbookViewer.css";

function FlipbookViewer() {
  const { id } = useParams();

  const [flipbook, setFlipbook] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFlipbook = async () => {
      try {
        /*
         * Get the flipbook record.
         */
        const {
          data,
          error: databaseError,
        } = await supabase
          .from("flipbooks")
          .select("*")
          .eq("id", id)
          .single();

        if (databaseError) {
          throw databaseError;
        }

        setFlipbook(data);

        /*
         * Create a temporary signed URL
         * for the private Storage file.
         */
        const {
          data: signedData,
          error: storageError,
        } = await supabase.storage
          .from("flipbooks")
          .createSignedUrl(
            data.original_file_path,
            60 * 60
          );

        if (storageError) {
          throw storageError;
        }

        setPdfUrl(signedData.signedUrl);

      } catch (error) {
        console.error(
          "Flipbook loading error:",
          error
        );

        setError(
          error.message ||
          "Unable to load this flipbook."
        );
      } finally {
        setLoading(false);
      }
    };

    loadFlipbook();
  }, [id]);

  if (loading) {
    return (
      <div className="flipbook-viewer-loading">
        Loading flipbook...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flipbook-viewer-error">
        <h2>
          Unable to open flipbook
        </h2>

        <p>
          {error}
        </p>

        <Link to="/dashboard">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flipbook-viewer-page">

      <header className="flipbook-viewer-header">

        <Link
          to="/dashboard"
          className="back-button"
        >
          ← Dashboard
        </Link>

        <h1>
          {flipbook?.title}
        </h1>

      </header>

     <main
        className="flipbook-viewer-content"
        style={{
          backgroundColor:
            flipbook?.background || "#eeeeee",
        }}
      >

        {pdfUrl && (
          <Flipbook
            initialFileUrl={pdfUrl}
            showCover={flipbook.show_cover}
            showShadow={flipbook.show_shadow}
            flipSpeed={flipbook.flip_speed}
          />
        )}

      </main>

    </div>
  );
}

export default FlipbookViewer;