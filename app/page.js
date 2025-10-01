"use client";

import { useEffect, useState } from "react";

async function fetchJSON(url, options) {
  const res = await fetch(url, { ...options, cache: "no-store" });
  if (!res.ok) throw new Error(await res.text());
  return res.status === 204 ? null : res.json();
}

export default function Home() {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [editing, setEditing] = useState(null); // id being edited
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function load() {
    setErr("");
    try {
      const data = await fetchJSON("/api/items");
      setItems(data);
    } catch (e) {
      setErr(String(e.message || e));
    }
  }

  useEffect(() => { load(); }, []);

  async function onCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setErr("");
    try {
      await fetchJSON("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, note })
      });
      setTitle(""); setNote("");
      await load();
    } catch (e) {
      setErr(String(e.message || e));
    } finally {
      setLoading(false);
    }
  }

  async function onSave(id, newTitle, newNote) {
    setLoading(true);
    setErr("");
    try {
      await fetchJSON(`/api/items/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, note: newNote })
      });
      setEditing(null);
      await load();
    } catch (e) {
      setErr(String(e.message || e));
    } finally {
      setLoading(false);
    }
  }

  async function onDelete(id) {
    if (!confirm("Delete this item?")) return;
    setLoading(true);
    setErr("");
    try {
      await fetchJSON(`/api/items/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      setErr(String(e.message || e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <h1>Next.js CRUD (MongoDB)</h1>
      <p className="small">Quick demo to practice VM deployment.</p>

      <div className="card">
        <form onSubmit={onCreate}>
          <div className="row">
            <input
              placeholder="Title (required)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
            />
            <button disabled={loading || !title.trim()} type="submit">Add</button>
          </div>
          <div className="spacer" />
          <textarea
            rows={3}
            placeholder="Note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={loading}
          />
        </form>
      </div>

      {err && <div className="card" style={{ borderColor: "#ef4444", color: "#991b1b" }}>
        <b>Error:</b> {err}
      </div>}

      {items.map((it) => (
        <ItemRow
          key={it._id}
          item={it}
          editing={editing === it._id}
          setEditing={setEditing}
          onSave={onSave}
          onDelete={onDelete}
          loading={loading}
        />
      ))}

      {items.length === 0 && <div className="card">No items yet.</div>}
    </div>
  );
}

function ItemRow({ item, editing, setEditing, onSave, onDelete, loading }) {
  const [t, setT] = useState(item.title);
  const [n, setN] = useState(item.note || "");

  useEffect(() => {
    if (editing) { setT(item.title); setN(item.note || ""); }
  }, [editing, item.title, item.note]);

  if (editing) {
    return (
      <div className="card">
        <input value={t} onChange={(e) => setT(e.target.value)} disabled={loading} />
        <div className="spacer" />
        <textarea rows={3} value={n} onChange={(e) => setN(e.target.value)} disabled={loading} />
        <div className="spacer" />
        <div className="row">
          <button onClick={() => onSave(item._id, t, n)} disabled={loading || !t.trim()}>Save</button>
          <button className="ghost" onClick={() => setEditing(null)} disabled={loading}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <div>
          <b>{item.title}</b>
          <div className="small">id: {item._id}</div>
          {item.note ? (<><div className="spacer" /> <div>{item.note}</div></>) : null}
        </div>
        <div className="row">
          <button className="ghost" onClick={() => setEditing(item._id)} disabled={loading}>Edit</button>
          <button onClick={() => onDelete(item._id)} disabled={loading}>Delete</button>
        </div>
      </div>
    </div>
  );
}
