import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { supabase } from "../Library/supabase";
import Flipbook from "../Components/Flipbook/Flipbook";

import "./publicFlipbook.css";

function PublicFlipbook() {
  const { id } = useParams();

  const [flipbook, setFlipbook] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPublicFlipbook = async () => {
      try {
        /*
         * Only published flipbooks can be opened.
         */
        const { data, error: databaseError } =
          await supabase
            .from("flipbooks")
            .select("*")
            .eq("id", id)
            .eq("is_published", true)
            .single();

        if (databaseError) {
          throw databaseError;
        }

        setFlipbook(data);

        /*
         * Generate a temporary URL
         * for the stored PDF.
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

        setPdfUrl(
          signedData.signedUrl
        );

      } catch (error) {
        console.error(
          "Public flipbook error:",
          error
        );

        setError(
          "This flipbook does not exist or has not been published."
        );

      } finally {
        setLoading(false);
      }
    };

    loadPublicFlipbook();
  }, [id]);

  if (loading) {
    return (
      <div className="public-loading">
        Loading flipbook...
      </div>
    );
  }

  if (error) {
    return (
      <div className="public-error">

        <div className="public-error-icon">
          📖
        </div>

        <h1>
          Flipbook unavailable
        </h1>

        <p>
          {error}
        </p>

      </div>
    );
  }

  return (
    <div
      className="public-flipbook"
      style={{
        backgroundColor:
          flipbook?.background ||
          "#eeeeee",
      }}
    >

      <header className="public-header">

        <div className="public-title">
          {flipbook?.title}
        </div>

        <div className="public-brand">
          We Create Flipbook
        </div>

      </header>

      <main className="public-content">

        {pdfUrl && (
          <Flipbook
            initialFileUrl={pdfUrl}
            showCover={
              flipbook?.show_cover
            }
            showShadow={
              flipbook?.show_shadow
            }
            flipSpeed={
              flipbook?.flip_speed
            }
          />
        )}

      </main>

    </div>
  );
}

export default PublicFlipbook;