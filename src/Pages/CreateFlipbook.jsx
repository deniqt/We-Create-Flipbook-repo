import { Link } from "react-router-dom";
import { useState } from "react";

import PDFUploader from "../components/Upload/PDFUploader";
import Flipbook from "../components/Flipbook/Flipbook";

import { supabase } from "../Library/supabase";

import "./createFlipbook.css";

function CreateFlipbook() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleCreate = async () => {
    if (!selectedFile) {
      alert("Please select a PDF first.");
      return;
    }

    if (!title.trim()) {
      alert("Please enter a title.");
      return;
    }

    setIsSaving(true);

    try {
      /*
       * Create a unique filename.
       */
      const fileName = `${crypto.randomUUID()}-${selectedFile.name}`;

      const filePath = `books/${fileName}`;

      /*
       * Upload PDF to Supabase Storage.
       */
      const { error: uploadError } = await supabase.storage
        .from("flipbooks")
        .upload(filePath, selectedFile, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }


      /*
       * User Retrieve
       */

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

      /*
       * Create database record.
       */
      const { data, error: databaseError } = await supabase
        .from("flipbooks")
        .insert({
        title: title.trim(),
        original_file_path: filePath,
        status: "draft",
        user_id: user.id,
        })
        .select()
        .single();

      if (databaseError) {
        /*
         * If the database insert fails after the
         * upload succeeded, remove the uploaded PDF.
         */
        await supabase.storage
          .from("flipbooks")
          .remove([filePath]);

        throw databaseError;
      }

      console.log("Flipbook created:", data);

      alert("Flipbook created successfully!");

    } catch (error) {
      console.error("Create flipbook error:", error);

      alert(
        error.message ||
        "Something went wrong while creating the flipbook."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="create-page">

      <header className="creator-header">
        <Link
          to="/"
          className="creator-logo"
        >
          ← We Create Flipbook
        </Link>
      </header>

      {!selectedFile ? (
        <main className="create-content">

          <div className="create-heading">
            <span>Create a flipbook</span>

            <h1>
              Bring your document
              <br />
              to life.
            </h1>

            <p>
              Upload a PDF and transform it into
              an interactive flipbook.
            </p>
          </div>

          <PDFUploader
            onFileSelected={setSelectedFile}
          />

        </main>
      ) : (
        <main className="create-content">

          <div className="create-heading">
            <span>Almost there</span>

            <h1>
              Give your flipbook
              <br />
              a name.
            </h1>

            <p>
              Choose a title before creating your flipbook.
            </p>
          </div>

          <div className="create-form">

            <label htmlFor="flipbook-title">
              Flipbook title
            </label>

            <input
              id="flipbook-title"
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="My Awesome Flipbook"
              maxLength={100}
            />

            <div className="selected-file-preview">

              <span>📕</span>

              <div>
                <strong>
                  {selectedFile.name}
                </strong>

                <small>
                  Ready to create
                </small>
              </div>

            </div>

            <button
              type="button"
              className="create-button"
              onClick={handleCreate}
              disabled={isSaving}
            >
              {isSaving
                ? "Creating Flipbook..."
                : "Create Flipbook"}
            </button>

            <button
              type="button"
              className="change-file-button"
              onClick={() => setSelectedFile(null)}
              disabled={isSaving}
            >
              Choose another PDF
            </button>

          </div>

        </main>
      )}

    </div>
  );
}

export default CreateFlipbook;