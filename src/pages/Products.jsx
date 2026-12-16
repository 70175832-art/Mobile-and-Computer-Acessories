import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import useCollection from "../useCollection";

const empty = { name: "", brand: "", category: "Computer", price: "", stock: "" };

export default function Products() {
  const products = useCollection("products");
  const sales = useCollection("sales");
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const reset = () => { setForm(empty); setEditId(null); };

  async function save(e) {
    e.preventDefault();
    if (products.some((p) => p.name.toLowerCase() === form.name.toLowerCase() && p.id !== editId)) {
      return alert("This product already exists.");
    }
    const data = { ...form, price: Number(form.price), stock: Number(form.stock) };
    try {
      if (editId) await updateDoc(doc(db, "products", editId), data);
      else await addDoc(collection(db, "products"), data);
      reset();
    } catch (err) {
      alert("Not saved: " + err.code);
    }
  }

  async function remove(id) {
    if (sales.some((s) => s.productId === id)) return alert("This product has sales records.");
    if (confirm("Delete this product?")) await deleteDoc(doc(db, "products", id));
  }

  function edit({ id, ...data }) {
    setForm(data);
    setEditId(id);
  }

  const shown = products.filter(
    (p) =>
      (filter === "All" || p.category === filter) &&
      (p.name + p.brand).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <form className="panel row g-2 mx-0 mb-3" onSubmit={save}>
        <div className="col-md-4">
          <input className="form-control" name="name" placeholder="Product name (e.g. Wireless Mouse)" required value={form.name} onChange={change} />
        </div>
        <div className="col-md-4">
          <input className="form-control" name="brand" placeholder="Brand" required value={form.brand} onChange={change} />
        </div>
        <div className="col-md-4">
          <select className="form-select" name="category" value={form.category} onChange={change}>
            <option>Computer</option>
            <option>Mobile</option>
          </select>
        </div>
        <div className="col-md-4">
          <input className="form-control" type="number" min="1" name="price" placeholder="Price (Rs)" required value={form.price} onChange={change} />
        </div>
        <div className="col-md-4">
          <input className="form-control" type="number" min="0" name="stock" placeholder="Stock quantity" required value={form.stock} onChange={change} />
        </div>
        <div className="col-md-4">
          <button className="btn btn-primary me-2">{editId ? "Update product" : "Add product"}</button>
          {editId && <button type="button" className="btn btn-light" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <div className="row g-2 mb-3">
        <div className="col-md-9">
          <input className="form-control" placeholder="Search by name or brand"
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="col-md-3">
          <select className="form-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            <option>Computer</option>
            <option>Mobile</option>
          </select>
        </div>
      </div>

      <div className="panel table-responsive">
        <table className="table align-middle mb-0">
          <thead>
            <tr><th>Name</th><th>Brand</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.brand}</td>
                <td><span className={"badge " + (p.category === "Computer" ? "bg-primary" : "bg-warning text-dark")}>{p.category}</span></td>
                <td>Rs {p.price}</td>
                <td>
                  {p.stock} {Number(p.stock) <= 5 && <span className="badge bg-danger">Low</span>}
                </td>
                <td className="text-nowrap">
                  <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => edit(p)}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => remove(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="mt-3 mb-0">No products found.</p>}
      </div>
    </>
  );
}
