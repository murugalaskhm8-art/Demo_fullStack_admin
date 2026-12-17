import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api, clearToken, getToken } from "../api.js";
import "./Dashboard.css";

const TABS = ["pending", "accepted", "rejected"];
const REFRESH_SECONDS = 10; // how often the list is checked for new products

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [tab, setTab] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null); // { type: "new" | "error", text }
  const known = useRef(null); // ids of products already seen (to spot new ones)
  const navigate = useNavigate();
  const token = getToken();

  const logout = useCallback(() => {
    clearToken();
    navigate("/login", { replace: true });
  }, [navigate]);

  // Loads all products. New pending ones (after the first load) show a notification.
  const load = useCallback(async () => {
    try {
      const data = await api("/products", { token });
      const fresh = known.current
        ? data.products.filter((p) => p.stage === "pending" && !known.current.has(p.id))
        : [];
      known.current = new Set(data.products.map((p) => p.id));
      setProducts(data.products);
      if (fresh.length) {
        setBanner({
          type: "new",
          text:
            fresh.length === 1
              ? `New product waiting: ${fresh[0].name} by ${fresh[0].seller}`
              : `${fresh.length} new products are waiting for your decision.`,
        });
      }
    } catch (err) {
      if (err.status === 401) return logout();
      setBanner({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, [token, logout]);

  useEffect(() => {
    if (!token) return undefined;
    load();
    const timer = setInterval(load, REFRESH_SECONDS * 1000);
    return () => clearInterval(timer);
  }, [token, load]);

  const pendingCount = products.filter((p) => p.stage === "pending").length;

  // Pending count in the browser tab title, like an inbox
  useEffect(() => {
    document.title = pendingCount ? `(${pendingCount}) Admin Panel` : "Admin Panel";
  }, [pendingCount]);

  if (!token) return <Navigate to="/login" replace />;

  async function decide(id, stage) {
    try {
      const data = await api(`/products/${id}/stage`, { method: "PATCH", token, body: { stage } });
      setProducts((list) => list.map((p) => (p.id === id ? data.product : p)));
      setBanner(null);
    } catch (err) {
      if (err.status === 401) return logout();
      setBanner({ type: "error", text: err.message });
    }
  }

  const shown = products.filter((p) => p.stage === tab);

  return (
    <div className="ad-page">
      <header className="ad-header">
        <h1>
          Admin Panel {pendingCount > 0 && <span className="ad-badge">{pendingCount} pending</span>}
        </h1>
        <button type="button" className="ad-logout" onClick={logout}>
          Log out
        </button>
      </header>

      {banner && (
        <div className={`ad-banner ad-banner-${banner.type}`} role={banner.type === "error" ? "alert" : "status"}>
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      <div className="ad-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
          >
            {t} ({products.filter((p) => p.stage === t).length})
          </button>
        ))}
      </div>

      {loading ? (
        <p className="ad-empty">Loading...</p>
      ) : shown.length === 0 ? (
        <p className="ad-empty">No {tab} products.</p>
      ) : (
        <div className="ad-list">
          {shown.map((p) => (
            <article key={p.id} className="ad-card">
              <img src={p.image} alt={p.name} className="ad-thumb" />
              <div className="ad-info">
                <h3>{p.name}</h3>
                <p>
                  {p.category} · by {p.seller}
                </p>
                <p>
                  ₹{p.price.toLocaleString("en-IN")} · Stock: {p.stock}
                </p>
                {p.description && <p className="ad-desc">{p.description}</p>}
              </div>
              <div className="ad-actions">
                {p.stage !== "accepted" && (
                  <button type="button" className="ad-accept" onClick={() => decide(p.id, "accepted")}>
                    Accept
                  </button>
                )}
                {p.stage !== "rejected" && (
                  <button type="button" className="ad-reject" onClick={() => decide(p.id, "rejected")}>
                    Reject
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
