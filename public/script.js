document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("chandaForm");
  const chandaList = document.querySelector("#chandaList tbody");
  const totalDisplay = document.getElementById("totalDisplay");

  let total = 0;

  fetch("/api/chanda")
    .then(res => res.json())
    .then(data => {
      console.log("Fetched data:",data);
      total = 0;
      data.forEach(entry => {
        addRow(entry);
        total += Number(entry.amount);
      });
      updateTotal(total);
    });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.elements["name"].value;
    const date = form.elements["date"].value;
    const amount = form.elements["amount"].value;

    const response = await fetch("/api/chanda", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, date, amount }),
    });

    const result = await response.json();

    if (response.ok) {
      location.reload(); // refresh to show new data
    } else {
      alert("Failed to save data: " + result.message);
    }
  });

  function addRow(entry) {
    const { id, name, date, amount } = entry;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${name}</td>
      <td>${date}</td>
      <td>₹${amount}</td>
      <td><button data-id="${id}" class="delete-btn">Delete</button></td>
    `;
    chandaList.appendChild(row);

    row.querySelector(".delete-btn").addEventListener("click", async () => {
      const confirmDelete = confirm("Are you sure you want to delete this entry?");
       if (!confirmDelete) return;

      const res = await fetch(`/api/chanda/${id}`, { method: "DELETE" });
      if (res.ok) {
        row.remove();
        total -= Number(amount);
        updateTotal(total);
      } else {
        alert("Failed to delete entry.");
      }
    });
  }

  function updateTotal(tot) {
    totalDisplay.dataset.total = tot;
    totalDisplay.innerHTML = `<strong>Total amount:</strong> ₹${tot}`;
  }
});