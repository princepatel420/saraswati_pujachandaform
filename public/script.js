document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("chandaForm");
  const chandaList = document.querySelector("#chandaList tbody");
  const totalDisplay = document.getElementById("totalDisplay");
  const qrBox = document.getElementById("qrBox");
  const paymentSelect = document.getElementById("paymentMode");
  let total = 0;

 // Show QR on Online selection
  paymentSelect.addEventListener("change", () => {
    qrBox.style.display = paymentSelect.value === "Online" ? "block" : "none";
  });

  // Fetch all existing entries
  fetch("/api/chanda")
    .then(res => res.json())
    .then(data => {
      total = 0;
      data.forEach(entry => {
        addRow(entry);
        total += Number(entry.amount);
      });
      updateTotal(total);
    })
    .catch(err => {
      console.error("Failed to fetch entries:", err);
    });

  // Handle form submission
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.elements["name"].value.trim();
    const date = form.elements["date"].value.trim();
    const amount = form.elements["amount"].value;
    const paymentMode = form.elements["paymentMode"].value;
    if (!name || !date || isNaN(amount) || Number(amount) <= 0 || !paymentMode) {
      alert("Please enter valid details and select payment mode.");
      return;
    }

    try {
      const response = await fetch("/api/chanda", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, date, amount, paymentMode }),
      });

      const result = await response.json();

      if (response.ok) {
        location.reload(); // reload to fetch updated list
      } else {
        alert("Failed to save data: " + result.message);
      }
    } catch (err) {
      alert("Error: Could not connect to server.");
      console.error(err);
    }
  });

  // Add a new row to the table
  function addRow(entry) {
    const { id, name, date, amount, paymentMode } = entry;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td data-label="Name">${name}</td>
      <td data-label="Date">${date}</td>
      <td data-label="Amount">₹${amount}</td>
      <td data-label="Payment">${paymentMode}</td>
      <td data-label="Actions"><button data-id="${id}" class="delete-btn">Delete</button></td>
    `;
    chandaList.appendChild(row);

    // Delete button handler
    row.querySelector(".delete-btn").addEventListener("click", async () => {
      const confirmDelete = confirm("Are you sure you want to delete this entry?");
      if (!confirmDelete) return;

      try {
        const res = await fetch(`/api/chanda/${id}`, { method: "DELETE" });
        if (res.ok) {
          row.remove();
          total -= Number(amount);
          updateTotal(total);
        } else {
          alert("Failed to delete entry.");
        }
      } catch (err) {
        alert("Server error during deletion.");
        console.error(err);
      }
    });
  }

  // Update total amount display
  function updateTotal(tot) {
    totalDisplay.dataset.total = tot;
    totalDisplay.innerHTML = `<strong>Total amount:</strong> ₹${tot}`;
  }
});
