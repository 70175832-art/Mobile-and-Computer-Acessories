import useCollection from "../useCollection";

export default function Dashboard() {
  const products = useCollection("products");
  const sales = useCollection("sales");

  const stats = [
    ["Total Products", products.length],
    ["Computer Items", products.filter((p) => p.category === "Computer").length],
    ["Mobile Items", products.filter((p) => p.category === "Mobile").length],
    ["Low Stock (5 or less)", products.filter((p) => Number(p.stock) <= 5).length],
    ["Total Sales", sales.length],
    ["Revenue (Rs)", sales.reduce((sum, s) => sum + Number(s.total), 0)],
  ];

  return (
    <div className="row g-3">
      {stats.map(([label, value], i) => (
        <div className="col-6 col-md-4" key={label}>
          <div className={"tag-card" + (i % 2 ? " alt" : "")}>
            <div className="display-6 fw-bold">{value}</div>
            <div>{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
