"use client";

import { useState } from "react";

export default function StockGroupPage() {
  const [name, setName] = useState("");

  async function createStockGroup() {
    const token = localStorage.getItem("token");
    const companyId = localStorage.getItem("companyId");

    const response = await fetch(
      "http://localhost:5000/api/stockgroup/create",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          companyId,
        }),
      }
    );

    const data = await response.json();

    if (response.ok) {
      alert("Stock Group Created");
      console.log(data);
    } else {
      alert(data.message);
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Create Stock Group</h1>

      <input
        className="border p-2 w-full mb-4"
        placeholder="Stock Group Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <button
        onClick={createStockGroup}
        className="bg-blue-600 text-white px-5 py-2 rounded"
      >
        Create
      </button>
    </div>
  );
}
