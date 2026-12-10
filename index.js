
// ===================================
// FindIt - HWIC Lost & Found
// JavaScript Functionality
// ===================================

// Current selected tab
let currentTab = "All";

// Load saved items from browser storage
let items = JSON.parse(
    localStorage.getItem("finditItems") || "null"
) || [
    {
        id: 1,
        name: "T-Scale",
        type: "Lost",
        category: "Other",
        location: "Classroom",
        description: "A T-Scale was lost. Please contact if found.",
        contact: "Contact the owner",
        photo: ""
    }
];


// ===================================
// Save Items
// ===================================

function saveItems() {

    localStorage.setItem(
        "finditItems",
        JSON.stringify(items)
    );

}


// ===================================
// Switch Tabs
// ===================================

function setTab(tab, button) {

    currentTab = tab;

    document.querySelectorAll(".tabs button").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    renderItems();

}


// ===================================
// Update Statistics
// ===================================

function updateStats() {

    document.getElementById("lostCount").textContent =
        items.filter(item => item.type === "Lost").length;

    document.getElementById("foundCount").textContent =
        items.filter(item => item.type === "Found").length;

    document.getElementById("reunitedCount").textContent =
        items.filter(item => item.type === "Reunited").length;

}


// ===================================
// Display and Filter Items
// ===================================

function renderItems() {

    const grid = document.getElementById("itemsGrid");

    const search = document.getElementById("search")
        .value.toLowerCase();

    const category = document.getElementById("category").value;

    const location = document.getElementById("location").value;


    // Filter items

    const filtered = items.filter(item => {

        const matchesTab =
            currentTab === "All" || item.type === currentTab;

        const matchesSearch =
            item.name.toLowerCase().includes(search) ||
            item.description.toLowerCase().includes(search);

        const matchesCategory =
            category === "All" || item.category === category;

        const matchesLocation =
            location === "All" || item.location === location;

        return matchesTab &&
            matchesSearch &&
            matchesCategory &&
            matchesLocation;

    });


    // Clear previous items

    grid.innerHTML = "";


    // Show message if no items found

    if (filtered.length === 0) {

        grid.innerHTML = `
            <div class="empty">
                <h2>No items found 🔍</h2>
                <p>Try another search or report an item.</p>
            </div>
        `;

        updateStats();

        return;
    }


    // Create item cards

    filtered.forEach(item => {

        const card = document.createElement("div");

        card.className = "item-card";

        const image = item.photo
            ? `<img src="${item.photo}" alt="Item photo">`
            : `<div class="no-image">♧</div>`;


        card.innerHTML = `
            ${image}

            <div class="item-info">

                <span class="status ${item.type.toLowerCase()}">
                    ${item.type}
                </span>

                <br><br>

                <span class="category">
                    ${escapeHTML(item.category)}
                </span>

                <h3>${escapeHTML(item.name)}</h3>

                <p>${escapeHTML(item.description)}</p>

                <small>
                    📍 ${escapeHTML(item.location)}
                </small>

                <button
                    class="green contact-btn"
                    onclick="contactOwner(${item.id})">

                    Contact / View Details

                </button>

            </div>
        `;

        grid.appendChild(card);

    });

    updateStats();

}


// ===================================
// Prevent HTML Injection
// ===================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[char]);

}


// ===================================
// Open Report Modal
// ===================================

function openModal(type) {

    document.getElementById("reportModal").style.display = "flex";

    document.getElementById("type").value = type;

    document.getElementById("formTitle").textContent =
        "Report an " + type + " Item";

}


// ===================================
// Close Report Modal
// ===================================

function closeModal() {

    document.getElementById("reportModal").style.display = "none";

    document.getElementById("reportForm").reset();

}


// ===================================
// Submit Report Form
// ===================================

document.getElementById("reportForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const photoFile = document.getElementById("photo").files[0];


    // Create new item object

    const item = {

        id: Date.now(),

        name: document.getElementById("itemName").value.trim(),

        type: document.getElementById("type").value,

        category: document.getElementById("itemCategory").value,

        location: document.getElementById("itemLocation").value,

        description: document.getElementById("description").value.trim(),

        contact: document.getElementById("contact").value.trim(),

        photo: ""

    };


    // Save and display report

    function finishReport(photo) {

        item.photo = photo;

        items.unshift(item);

        saveItems();

        renderItems();

        closeModal();

        alert("Your item has been reported successfully!");

    }


    // Upload photo if selected

    if (photoFile) {

        if (!photoFile.type.startsWith("image/")) {
            alert("Please select a valid image.");
            return;
        }

        const reader = new FileReader();

        reader.onload = () => finishReport(reader.result);

        reader.onerror = () => {
            alert("Could not read the selected image.");
        };

        reader.readAsDataURL(photoFile);

    } else {

        finishReport("");

    }

});


// ===================================
// Contact Item Owner
// ===================================

function contactOwner(id) {

    const item = items.find(item => item.id === id);

    if (!item) return;

    alert(

        "Item: " + item.name +

        "\nStatus: " + item.type +

        "\nLocation: " + item.location +

        "\nContact: " + item.contact

    );

}


// ===================================
// Initialize Website
// ===================================

renderItems();
