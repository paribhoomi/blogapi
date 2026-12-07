
import { useEffect, useState } from "react";
import api from "./services/api/api";
import "./App.css";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [blogs, setBlogs] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 5;

  const [editingId, setEditingId] = useState(null);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [error, setError] = useState("");

  // Login
  const login = async () => {
    try {
      const response = await api.post("/login");

      localStorage.setItem(
        "token",
        response.data.access_token
      );

      setToken(response.data.access_token);
      setError("");
    } catch (err) {
      setError("Login failed");
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setBlogs([]);
  };

  // Fetch blogs
  const fetchBlogs = async () => {
    try {
      const response = await api.get("/blogs", {
        params: {
          page,
          limit,
          search,
        },
      });

      setBlogs(response.data.data);
      setTotal(response.data.total);
      setError("");
    } catch (err) {
      setError("Unable to fetch blogs");
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [page, search]);

  // Create / Update blog
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const blogData = {
        title,
        content,
      };

      if (editingId) {
        await api.put(`/blogs/${editingId}`, blogData);
      } else {
        await api.post("/blogs", blogData);
      }

      setTitle("");
      setContent("");
      setEditingId(null);

      fetchBlogs();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Operation failed"
      );
    }
  };

  // Edit blog
  const editBlog = (blog) => {
    setEditingId(blog.id);
    setTitle(blog.title);
    setContent(blog.content);
    setSelectedBlog(null);
  };

  // Delete blog
  const deleteBlog = async (id) => {
    if (!window.confirm("Delete this blog?")) return;

    try {
      await api.delete(`/blogs/${id}`);
      fetchBlogs();
      setSelectedBlog(null);
    } catch (err) {
      setError("Delete failed");
    }
  };

  // View one blog
  const viewBlog = async (id) => {
    try {
      const response = await api.get(`/blogs/${id}`);
      setSelectedBlog(response.data);
    } catch (err) {
      setError("Blog not found");
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container">

      <h1>My Blog Application</h1>

      {error && <p className="error">{error}</p>}

      {!token ? (
        <div className="login-box">
          <h2>Admin Login</h2>
          <button onClick={login}>Login</button>
        </div>
      ) : (
        <>
          <button onClick={logout}>Logout</button>

          <h2>
            {editingId ? "Update Blog" : "Create Blog"}
          </h2>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Blog Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Blog Content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />

            <button type="submit">
              {editingId ? "Update Blog" : "Create Blog"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setTitle("");
                  setContent("");
                }}
              >
                Cancel
              </button>
            )}
          </form>

          <h2>All Blogs</h2>

          <input
            type="text"
            placeholder="Search blogs..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />

          {blogs.length === 0 ? (
            <p>No blogs found.</p>
          ) : (
            blogs.map((blog) => (
              <div className="blog-card" key={blog.id}>
                <h3>{blog.title}</h3>

                <p>{blog.content}</p>

                <button onClick={() => viewBlog(blog.id)}>
                  View
                </button>

                <button onClick={() => editBlog(blog)}>
                  Edit
                </button>

                <button onClick={() => deleteBlog(blog.id)}>
                  Delete
                </button>
              </div>
            ))
          )}

          <div className="pagination">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {Math.max(totalPages, 1)}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}

      {selectedBlog && (
        <div className="modal">
          <h2>{selectedBlog.title}</h2>
          <p>{selectedBlog.content}</p>

          <button
            onClick={() => setSelectedBlog(null)}
          >
            Close
          </button>
        </div>
      )}

    </div>
  );
}

export default App;
