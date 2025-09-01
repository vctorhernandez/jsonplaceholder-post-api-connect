import { useEffect, useState } from "react";

const API_URL = "https://jsonplaceholder.typicode.com/posts";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // formulario
  const [form, setForm] = useState({
    id: null,
    title: "",
    body: "",
    userId: 1,
  });

  useEffect(() => {
    // LECTURA al cargar el componente
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error(`Error al leer: ${res.status}`);
        const data = await res.json();
        setPosts(data);
      } catch (e) {
        setError(e.message || "Error desconocido al leer");
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === "userId" ? Number(value) : value }));
  };

  // CREAR
  const handleCreate = async () => {
    try {
      setError("");
      const payload = {
        title: form.title.trim(),
        body: form.body.trim(),
        userId: form.userId || 1,
      };
      if (!payload.title || !payload.body) {
        alert("Título y Cuerpo son obligatorios.");
        return;
      }
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=UTF-8" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Error al crear: ${res.status}`);
      const created = await res.json();
      
      setPosts((prev) => [created, ...prev]);
      // Limpiar formulario
      setForm({ id: null, title: "", body: "", userId: 1 });
    } catch (e) {
      setError(e.message || "Error desconocido al crear");
    }
  };

  // Cargar datos en el formulario
  const loadForEdit = (post) => {
    setForm({ id: post.id, title: post.title, body: post.body, userId: post.userId ?? 1 });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ACTUALIZAR
  const handleUpdate = async () => {
    if (!form.id) {
      alert("Selecciona primero un post para actualizar.");
      return;
    }
    try {
      setError("");
      const res = await fetch(`${API_URL}/${form.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json; charset=UTF-8" },
        body: JSON.stringify({
          id: form.id,
          title: form.title.trim(),
          body: form.body.trim(),
          userId: form.userId || 1,
        }),
      });
      if (!res.ok) throw new Error(`Error al actualizar: ${res.status}`);
      const updated = await res.json();
      setPosts((prev) => prev.map((p) => (p.id === form.id ? updated : p)));
      setForm({
        id: updated.id,
        title: updated.title,
        body: updated.body,
        userId: updated.userId ?? 1,
      });
    } catch (e) {
      setError(e.message || "Error desconocido al actualizar");
    }
  };

  // BORRAR
  const handleDelete = async (id) => {
    const ok = window.confirm("¿Seguro que quieres borrar este post?");
    if (!ok) return;
    try {
      setError("");
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Error al borrar: ${res.status}`);
      setPosts((prev) => prev.filter((p) => p.id !== id));
      if (form.id === id) setForm({ id: null, title: "", body: "", userId: 1 });
    } catch (e) {
      setError(e.message || "Error desconocido al borrar");
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 16, fontFamily: "system-ui, sans-serif" }}>
      <h1>CRUD con JSONPlaceholder (Posts)</h1>

      {/* Formulario */}
      <section style={{ border: "1px solid #ddd", padding: 16, borderRadius: 8, marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>
          {form.id ? `Editando post #${form.id}` : "Crear nuevo post"}
        </h2>
        <div style={{ display: "grid", gap: 12 }}>
          <label>
            Usuario:
            <input type="number" name="userId" value={form.userId} onChange={handleChange} min={1} step={1}
              style={{ width: 120, marginLeft: 8 }}
            />
          </label>
          <label>
            Título:
            <input type="text" name="title" value={form.title} onChange={handleChange} placeholder="Escribe el título"
              style={{ width: "100%", marginTop: 4 }}
            />
          </label>
          <label>
            Contenido:
            <textarea name="body" value={form.body} onChange={handleChange} placeholder="Escribe el contenido" rows={4}
              style={{ width: "100%", marginTop: 4 }}
            />
          </label>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button onClick={handleCreate} disabled={loading}>Crear</button>
            <button onClick={handleUpdate} disabled={loading || !form.id}>Actualizar</button>
            <button onClick={() => setForm({ id: null, title: "", body: "", userId: 1 })} type="button">Limpiar formulario</button>
          </div>

          {error && (
            <div style={{ color: "crimson" }}>
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
      </section>

      {/* Listado */}
      <section>
        <h2 style={{ marginTop: 0 }}>Listado de posts</h2>
        {loading ? (
          <p>Cargando posts...</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 12 }}>
            {posts.map((p) => (
              <li key={p.id} style={{ border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 8 }}>
                  <div>
                    <h3 style={{ margin: "0 0 4px" }}>
                      #{p.id} — {p.title}
                    </h3>
                    <small style={{ opacity: 0.8 }}>userId: {p.userId}</small>
                    <p style={{ marginTop: 8 }}>{p.body}</p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 120 }}>
                    <button onClick={() => loadForEdit(p)}>Editar</button>
                    <button onClick={() => handleDelete(p.id)} style={{ background: "#ffe8e8" }}>
                      Borrar
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
