import { useState } from "react";
import { addDoc, collection, deleteDoc, doc, increment, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import useCollection from "../useCollection";

const empty = { customer: "", phone: "", productId: "", quantity: "" };

export default function Sales() {
  const sales = useCollection("sales");
  const products = useCollection("products");
  const [form, setForm] = useState(empty);
  const [search, setSearch] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const selected = products.find((p) => p.id === form.productId);
  const qty = Number(form.quantity) || 0;

  // Record a sale and reduce the product stock
  async function save(e) {
    e.preventDefault();
    if (!selected) return alert("Please select a product.");
    if (qty > Number(selected.stock)) return alert("Only " + selected.stock + " in stock.");
    try {
      await addDoc(collection(db, "sales"), {
        customer: form.customer,
        phone: form.phone,
        productId: selected.id,
        productName: selected.name,
        price: Number(selected.price),
        quantity: qty,
        total: Number(selected.price) * qty,
        date: new Date().toISOString().slice(0, 10),
      });
      await updateDoc(doc(db, "products", selected.id), { stock: increment(-qty) });
      setForm(empty);
    } catch (err) {
      alert("Not saved: " + err.code);
    }
  }

  // Deleting a sale puts the items back in stock
  async function remove(sale) {
    if (!confirm("Delete this sale? Stock will be restored.")) return;
    try {
      await deleteDoc(doc(db, "sales", sale.id));
      if (products.some((p) => p.id === sale.productId)) {
        await updateDoc(doc(db, "products", sale.productId), { stock: increment(sale.quantity) });
      }
    } catch (err) {
      alert("Not deleted: " + err.code);
    }
  }

  const shown = sales.filter((s) =>
    (s.customer + s.productName).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <form className="panel row g-2 mx-0 mb-3" onSubmit={save}>
        <div className="col-md-3">
          <input className="form-control" name="customer" placeholder="Customer name" required value={form.customer} onChange={change} />
        </div>
        <div className="col-md-3">
          <input className="form-control" name="phone" placeholder="Phone (03001234567)" pattern="03[0-9]{9}"
            title="11 digits starting with 03" required value={form.phone} onChange={change} />
        </div>
        <div className="col-md-4">
          <select className="form-select" name="productId" required value={form.productId} onChange={change}>
            <option value="">Select product</option>
            {products.filter((p) => Number(p.stock) > 0).map((p) => (
              <option key={p.id} value={p.id}>{p.name} - Rs {p.price} ({p.stock} left)</option>
            ))}
          </select>
        </div>
        <div className="col-md-2">
          <input className="form-control" type="number" min="1" name="quantity" placeholder="Qty" required value={form.quantity} onChange={change} />
        </div>
        <div className="col-12">
          <button className="btn btn-primary me-3">Record sale</button>
          {selected && qty > 0 && <strong>Total: Rs {Number(selected.price) * qty}</strong>}
        </div>
      </form>

      <input className="form-control mb-3" placeholder="Search by customer or product"
        value={search} onChange={(e) => setSearch(e.target.value)} />

      <div className="panel table-responsive">
        <table className="table align-middle mb-0">
          <thead>
            <tr><th>Date</th><th>Customer</th><th>Phone</th><th>Product</th><th>Qty</th><th>Total</th><th></th></tr>
          </thead>
          <tbody>
            {shown.map((s) => (
              <tr key={s.id}>
                <td className="text-nowrap">{s.date}</td><td>{s.customer}</td><td>{s.phone}</td>
                <td>{s.productName}</td><td>{s.quantity}</td><td>Rs {s.total}</td>
                <td><button className="btn btn-sm btn-outline-danger" onClick={() => remove(s)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="mt-3 mb-0">No sales found.</p>}
      </div>
    </>
  );
}
