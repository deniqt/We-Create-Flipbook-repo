import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { supabase } from "../Library/supabase";

import "./dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [flipbooks, setFlipbooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shareUrl, setShareUrl] = useState("");
  const [showShareModal, setShowShareModal] = useState(false);

  const loadDashboard = async () => {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        navigate("/login");
        return;
      }

      setUser(user);

      const {
        data,
        error,
      } = await supabase
        .from("flipbooks")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", {
          ascending: false,
        });

      if (error) {
        throw error;
      }

      setFlipbooks(data || []);

    } catch (error) {
      console.error(
        "Dashboard loading error:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();

    navigate("/login");
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading your flipbooks...
      </div>
    );
  }

  const handleShare = (flipbookId) => {
  const url =
    `${window.location.origin}/view/${flipbookId}`;

  setShareUrl(url);
  setShowShareModal(true);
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
    <div className="dashboard-page">

      <header className="dashboard-header">

        <Link
          to="/dashboard"
          className="dashboard-logo"
        >
          We Create Flipbook
        </Link>

        <div className="dashboard-actions">

          <span className="user-email">
            {user?.email}
          </span>

          <button
            onClick={handleLogout}
            className="logout-button"
          >
            Log out
          </button>

        </div>

      </header>

      <main className="dashboard-content">

        <div className="dashboard-heading">

          <div>
            <span>Dashboard</span>

            <h1>
              My Flipbooks
            </h1>

            <p>
              Create and manage your digital publications.
            </p>
          </div>

          <Link
            to="/create"
            className="create-book-button"
          >
            + Create Flipbook
          </Link>

        </div>

        {flipbooks.length === 0 ? (
          <div className="empty-dashboard">

            <div className="empty-icon">
              📖
            </div>

            <h2>
              Your library is empty.
            </h2>

            <p>
              Create your first flipbook to get started.
            </p>

            <Link
              to="/create"
              className="create-book-button"
            >
              Create your first flipbook
            </Link>

          </div>
        ) : (
          <div className="flipbook-grid">

            {flipbooks.map((flipbook) => (
              <div className="flipbook-card">

                <div className="flipbook-card-preview">
                    📖
                </div>

                <div className="flipbook-card-body">

                    <div className="flipbook-card-title-row">

                    <h3>
                        {flipbook.title}
                    </h3>

                    <span
                        className={
                        flipbook.is_published
                            ? "status-badge published"
                            : "status-badge draft"
                        }
                    >
                        {flipbook.is_published
                        ? "Published"
                        : "Draft"}
                    </span>

                    </div>

                    {flipbook.description && (
                    <p className="flipbook-description">
                        {flipbook.description}
                    </p>
                    )}

                    <div className="flipbook-date">
                    Updated{" "}
                    {new Date(
                        flipbook.updated_at ||
                        flipbook.created_at
                    ).toLocaleDateString()}
                    </div>

                    <div className="flipbook-actions">

                    {flipbook.is_published && (
                        <Link
                        to={`/view/${flipbook.id}`}
                        className="dashboard-button open"
                        >
                        Open
                        </Link>
                    )}

                    <Link
                        to={`/flipbook/${flipbook.id}/edit`}
                        className="dashboard-button edit"
                    >
                        Edit
                    </Link>

                    {flipbook.is_published && (
                        <button
                        className="dashboard-button share"
                        onClick={() =>
                            handleShare(flipbook.id)
                        }
                        >
                        Share
                        </button>
                    )}

                    </div>

                </div>

                </div>
            ))}

          </div>
        )}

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
                🔗
            </div>

            <h2>
                Share Flipbook
            </h2>

            <p>
                Anyone with this link can view
                your published flipbook.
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

export default Dashboard;