import { useState, useEffect } from "react";
import { getNotifications, sendNotification } from "../api";
// Hubi inaad halkan ka soo dhoofsato API-ga kuu keenaya dadka isticmaala nidaamka (e.g., getAllUsers)
// Haddii magaca kale u yaallo api-gaaga, waad beddeli kartaa
import { getAllUsers } from "../api";
import { useToast, ToastContainer } from "../components/Toast";
import { parseList } from "../api/helpers"; // Haddii api-gaagu u baahan yahay parseList

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]); // Halkaan waxaan ku kaydinaynaa liiska dadka (users)
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", message: "", userId: "" });
  const [saving, setSaving] = useState(false);
  const { toasts, addToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await getNotifications();
      const list = res?.data ?? [];
      setNotifications(Array.isArray(list) ? list : []);
    } catch (e) {}
    setLoading(false);
  };

  // Soo dejinta dhamaan dadka isticmaala nidaamka marka boggu uu bilowdo
  useEffect(() => {
    load();

    if (typeof getAllUsers === "function") {
      getAllUsers()
        .then((res) => {
          // Hubi qaabka xogta api-gaagu u soo celiyo (ha ahaato res, res.data, ama parseList(res))
          const userList = res?.data ?? parseList(res) ?? [];
          setUsers(Array.isArray(userList) ? userList : []);
        })
        .catch((e) => console.error("Error loading users:", e));
    }
  }, []);

  const handleSend = async () => {
    if (!form.title || !form.message)
      return addToast("Title and message required", "error");
    setSaving(true);
    try {
      await sendNotification({
        ...form,
        userId: form.userId ? parseInt(form.userId) : undefined,
      });
      addToast("Notification sent");
      setForm({ title: "", message: "", userId: "" });
      load();
    } catch (e) {
      addToast(e.message, "error");
    }
    setSaving(false);
  };

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="page-wrapper">
      <ToastContainer toasts={toasts} />
      <div className="page-header">
        <h1 className="page-title">Notifications</h1>
        {unread > 0 && (
          <span className="badge badge-warning">{unread} unread</span>
        )}
      </div>

      <div className="grid-2">
        {/* Send */}
        <div className="card">
          <div className="card-header">Send Notification</div>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              className="form-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Notification title"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Message</label>
            <textarea
              className="form-input"
              style={{ minHeight: 100, resize: "vertical" }}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Write your message here..."
            />
          </div>

          {/* Halkaan waxaa laga bedelay input-kii caadiga ahaa oo laga dhigay Select Option dropdown */}
          <div className="form-group">
            <label className="form-label">Recipient (User)</label>
            <select
              className="form-select"
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
            >
              <option value="">— Broadcast to All Users —</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName || u.name || `User #${u.id}`} [
                  {u.role || "No Role"}]
                </option>
              ))}
            </select>
            <div
              style={{
                fontSize: "0.75rem",
                color: "var(--text-muted)",
                marginTop: "0.3rem",
              }}
            >
              Select a specific user or leave as broadcast to send to all.
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleSend}
            disabled={saving}
            style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
          >
            <span>◆</span>
            {saving ? "Sending..." : "Send Notification"}
          </button>
        </div>

        {/* Inbox */}
        <div className="card" style={{ padding: 0 }}>
          <div
            style={{
              padding: "1rem 1.25rem",
              borderBottom: "1px solid var(--border)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              className="card-header"
              style={{ margin: 0, padding: 0, border: 0 }}
            >
              Received Notifications
            </span>
            <button className="btn btn-secondary btn-sm" onClick={load}>
              Refresh
            </button>
          </div>
          {loading ? (
            <div style={{ textAlign: "center", padding: "2rem" }}>
              <span className="spinner" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">◆</div>
              <div className="empty-state-text">No notifications</div>
            </div>
          ) : (
            <div style={{ maxHeight: 420, overflowY: "auto" }}>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: "1rem 1.25rem",
                    borderBottom: "1px solid var(--border)",
                    opacity: n.isRead ? 0.6 : 1,
                    transition: "opacity 0.2s",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "0.3rem",
                      alignItems: "flex-start",
                      gap: "0.5rem",
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 500,
                        color: "var(--text-primary)",
                        fontSize: "0.9rem",
                      }}
                    >
                      {n.title}
                    </span>
                    {!n.isRead && (
                      <span
                        className="badge badge-warning"
                        style={{ fontSize: "0.6rem", flexShrink: 0 }}
                      >
                        New
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      color: "var(--text-secondary)",
                      fontSize: "0.88rem",
                      marginBottom: "0.25rem",
                      lineHeight: 1.5,
                    }}
                  >
                    {n.message}
                  </div>
                  <div
                    style={{
                      color: "var(--text-muted)",
                      fontFamily: "'Poppins',sans-serif",
                      fontSize: "0.68rem",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : "—"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
