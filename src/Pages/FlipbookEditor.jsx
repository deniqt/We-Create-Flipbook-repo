import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { supabase } from "../Library/supabase";
import Flipbook from "../Components/Flipbook/Flipbook";


import "./flipbookEditor.css";

function FlipbookEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [flipbook, setFlipbook] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);

  const [background, setBackground] = useState("#eeeeee");
  const [showShadow, setShowShadow] = useState(true);
  const [showCover, setShowCover] = useState(true);
  const [flipSpeed, setFlipSpeed] = useState(800);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [published, setPublished] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
 const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    const loadFlipbook = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          navigate("/login");
          return;
        }

        const { data, error } = await supabase
          .from("flipbooks")
          .select("*")
          .eq("id", id)
          .eq("user_id", user.id)
          .single();

        if (error) {
          throw error;
        }

        setFlipbook(data);

        if (data.background) {
          setBackground(data.background);
        }

        if (data.show_shadow !== null) {
          setShowShadow(data.show_shadow);
        }

        if (data.show_cover !== null) {
          setShowCover(data.show_cover);
        }

        if (data.flip_speed) {
          setFlipSpeed(data.flip_speed);
        }


        setPublished(data.is_published || false);

        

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
          "Editor loading error:",
          error
        );

        alert("Unable to load this flipbook.");
        navigate("/dashboard");

      } finally {
        setLoading(false);
      }
    };

    loadFlipbook();
  }, [id, navigate]);

  const handleSave = async () => {
    setSaving(true);

    try {
      const { error } = await supabase
        .from("flipbooks")
        .update({
          background,
          show_shadow: showShadow,
          show_cover: showCover,
          flip_speed: flipSpeed,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) {
        throw error;
      }

      alert("Changes saved!");

    } catch (error) {
      console.error(
        "Save error:",
        error
      );

      alert(
        error.message ||
        "Unable to save changes."
      );

    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="editor-loading">
        Loading editor...
      </div>
    );
  }


 const handlePublish = async () => {
  setSaving(true);

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      throw userError;
    }

    if (!user) {
      alert("Please log in first.");
      return;
    }

    const { error } = await supabase
      .from("flipbooks")
      .update({
        background,
        show_shadow: showShadow,
        show_cover: showCover,
        flip_speed: flipSpeed,

        is_published: true,
        published_at: new Date().toISOString(),

        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      throw error;
    }

    setPublished(true);
    

    const publicUrl =
    `${window.location.origin}/view/${id}`;

    setShareUrl(publicUrl);
    setShowShareModal(true);

    alert("Flipbook published!");

  } catch (error) {
    console.error(
      "Publish error:",
      error
    );

    alert(
      error.message ||
      "Unable to publish flipbook."
    );

  } finally {
    setSaving(false);
  }
};


const handleCopyLink = async () => {
  try {
    await navigator.clipboard.writeText(
      shareUrl
    );

    alert("Link copied!");
  } catch (error) {
    console.error(
      "Copy link error:",
      error
    );
  }
};

  return (
    <div className="editor-page">

      <header className="editor-header">

        <Link
          to="/dashboard"
          className="editor-back"
        >
          ← Dashboard
        </Link>

        <div className="editor-title">
          {flipbook?.title}
        </div>

        <button
          className="save-button"
          onClick={handleSave}
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : "Save Changes"}
        </button>

         <button
        className="publish-button"
        onClick={handlePublish}
        disabled={saving}
        >
        {published
            ? "✓ Published"
            : "🚀 Publish"}
        </button>

      </header>

      <main className="editor-main">

        <aside className="editor-sidebar">

          <div className="settings-section">

            <h3>
              Appearance
            </h3>

            <div className="setting">

              <label>
                Background
              </label>

              <div className="background-options">

                {[
                  "#eeeeee",
                  "#ffffff",
                  "#1c1c1c",
                  "#d8d0c4",
                ].map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={
                      background === color
                        ? "color-option active"
                        : "color-option"
                    }
                    style={{
                      backgroundColor: color,
                    }}
                    onClick={() =>
                      setBackground(color)
                    }
                  />
                ))}

              </div>

            </div>

            <div className="setting">

              <label>
                Page shadow
              </label>

              <button
                type="button"
                className={
                  showShadow
                    ? "toggle active"
                    : "toggle"
                }
                onClick={() =>
                  setShowShadow(!showShadow)
                }
              >
                {showShadow
                  ? "On"
                  : "Off"}
              </button>

            </div>

          </div>

          <div className="settings-section">

            <h3>
              Behavior
            </h3>

            <div className="setting">

              <label>
                Show cover
              </label>

              <button
                type="button"
                className={
                  showCover
                    ? "toggle active"
                    : "toggle"
                }
                onClick={() =>
                  setShowCover(!showCover)
                }
              >
                {showCover
                  ? "On"
                  : "Off"}
              </button>

            </div>

            <div className="setting">

              <label>
                Flip speed
              </label>

              <select
                value={flipSpeed}
                onChange={(event) =>
                  setFlipSpeed(
                    Number(event.target.value)
                  )
                }
              >
                <option value={400}>
                  Fast
                </option>

                <option value={800}>
                  Normal
                </option>

                <option value={1200}>
                  Slow
                </option>
              </select>

            </div>

          </div>

        </aside>

        <section
          className="editor-preview"
          style={{
            background,
          }}
        >

          {pdfUrl && (
            <Flipbook
              initialFileUrl={pdfUrl}
              showCover={showCover}
              showShadow={showShadow}
              flipSpeed={flipSpeed}
            />
          )}

        </section>

      </main>


      {showShareModal && (
        <div className="share-overlay">

            <div className="share-modal">

            <button
                className="share-close"
                onClick={() =>
                setShowShareModal(false)
                }
            >
                ×
            </button>

            <div className="share-icon">
                🚀
            </div>

            <h2>
                Flipbook Published!
            </h2>

            <p>
                Your flipbook is now public.
            </p>

            <div className="share-url-box">
                <input
                type="text"
                value={shareUrl}
                readOnly
                />

                <button
                onClick={handleCopyLink}
                >
                Copy
                </button>
            </div>

            <div className="share-actions">

                <button
                className="open-flipbook-button"
                onClick={() =>
                    window.open(
                    shareUrl,
                    "_blank"
                    )
                }
                >
                Open Flipbook
                </button>

                <button
                className="done-button"
                onClick={() =>
                    setShowShareModal(false)
                }
                >
                Done
                </button>

            </div>

            </div>

        </div>
        )}

    </div>
  );
}

export default FlipbookEditor;