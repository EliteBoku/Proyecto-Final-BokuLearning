import React, { useEffect, useState } from "react";
import ventaService from "../api/venta.service";
import "./PurchaseForm.css";

// fallback local (imagen que subiste)
const DESIGN_FALLBACK = "/mnt/data/bc746a5b-a9eb-49d5-80f7-ee34c72f35f7.png";

export default function PurchaseForm({ course, onSuccess, onCancel }) {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("currentUser");
      const u = raw ? JSON.parse(raw) : null;
      if (u) setEmail(u.email || "");
    } catch (e) {
      console.warn("currentUser parse failed", e);
    }
  }, []);

  function toPublicUrl(pathOrUrl) {
    if (!pathOrUrl) return DESIGN_FALLBACK;
    const p = String(pathOrUrl);
    if (
      p.startsWith("http://") ||
      p.startsWith("https://") ||
      p.startsWith("/files/") ||
      p.startsWith("/mnt/") ||
      p.startsWith("/")
    ) {
      return p;
    }
    return `/files/${p.replace(/^\/+/, "")}`;
  }

  async function handlePay(e) {
    e?.preventDefault();
    setError(null);
    setLoading(true);
    try {
      // Llamada al backend: endpoint que crea Venta + Inscripcion en una transacción
      // No enviamos card details porque la compra es simulada
      const result = await ventaService.purchaseCourse(course.id, { note });
      if (onSuccess) onSuccess(result);
    } catch (err) {
      console.error("Purchase error", err);
      setError(err?.response?.data?.message || err?.message || "Error al procesar la compra");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="purchase-modal" role="dialog" aria-modal="true">
      <div className="purchase-card">
        <div className="purchase-grid">
          <div className="purchase-left">
            <div className="badge">TEST MODE</div>
            <div className="price">{course.price != null ? `${course.price}$` : "Gratis"}</div>

            <div
              className="course-image"
              style={{ backgroundImage: `url(${toPublicUrl(course.thumbnailUrl || course.thumbnailPath)})` }}
              role="img"
              aria-label={course.title}
            />

            <div className="course-title">{course.title}</div>
            <div className="course-sub">{course.subtitle}</div>
          </div>

          <form className="purchase-right" onSubmit={handlePay}>
            <h3>Comprar curso</h3>

            <label className="label">
              Email (comprador)
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                disabled
                title="Se usa el email del usuario autenticado"
              />
            </label>

            <label className="label">
              Monto
              <input
                type="text"
                value={course.price != null ? String(course.price) : "0"}
                readOnly
                disabled
              />
            </label>

            <label className="label">
              Nota (opcional)
              <input
                type="text"
                className="input-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Referencia / nota de compra"
              />
            </label>

            {error && <div className="error">{error}</div>}

            <div className="purchase-actions">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Procesando..." : `Pagar ${course.price ? `$${course.price}` : ""}`}
              </button>
              <button type="button" className="btn-secondary btn-cancel-pay" onClick={() => onCancel && onCancel()} disabled={loading}>
                Cancelar
              </button>
            </div>

            <div className="small-note">
              Se registrará una Venta (COMPLETED) y la Inscripción se creará inmediatamente (modo demo).
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
