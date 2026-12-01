const bookList = document.getElementById("book-list");
const searchInput = document.getElementById("book-search");
const priceFilter = document.getElementById("price-filter");
const conditionFilter = document.getElementById("condition-filter");
const sortOrder = document.getElementById("sort-order");
const filterForm = document.getElementById("book-filters");
const noBooks = document.getElementById("no-books");
const bookStatus = document.getElementById("book-status");
const resetAllBooks = document.getElementById("reset-all-books");

const BOOKS_DATA_URL = "../assets/data/books.json";
const BOOKS_PER_PAGE = 12;
let books = [];
let filteredBooks = [];
let selectedGroup = "all";
let currentPage = 1;

function normalizeText(value = "") {
    return String(value)
        .toLocaleLowerCase("vi")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .trim();
}

function formatPrice(price) {
    return `${Number(price).toLocaleString("vi-VN")}đ`;
}

function normalizeBookRecord(book) {
    return {
        id: String(book.id),
        title: String(book.title || ""),
        group: String(book.group || ""),
        type: String(book.type || ""),
        author: String(book.author || ""),
        price: Number(book.price),
        oldPrice: Number(book.oldPrice) || Number(book.price),
        condition: Number(book.condition) || 0,
        status: String(book.status || ""),
        image: String(book.image || ""),
        description: String(book.description || ""),
        views: Number(book.views) || 0,
        purchases: Number(book.purchases) || 0
    };
}

function createBookCard(book) {
    const column = document.createElement("div");
    column.className = "col-12 col-sm-6 col-lg-3 mb-4";

    const card = document.createElement("article");
    card.className = "book-card";

    const imageLink = document.createElement("a");
    imageLink.href = `book-detail.html?id=${encodeURIComponent(book.id)}`;
    imageLink.className = "book-image-wrapper";
    imageLink.setAttribute("aria-label", `Xem chi tiết ${book.title}`);

    if (book.image) {
        const image = document.createElement("img");
        image.src = book.image;
        image.alt = book.title;
        image.loading = "lazy";
        imageLink.appendChild(image);
    } else {
        const placeholder = document.createElement("span");
        placeholder.className = "book-cover-placeholder";
        placeholder.textContent = "BOOKBACK";
        imageLink.appendChild(placeholder);
    }

    const condition = document.createElement("span");
    condition.className = "book-condition";
    condition.textContent = `${book.condition}% mới`;
    imageLink.appendChild(condition);

    const content = document.createElement("div");
    content.className = "book-card-content";

    const title = document.createElement("h3");
    title.textContent = book.title;
    content.appendChild(title);

    const price = document.createElement("div");
    price.className = "book-price";

    const oldPrice = document.createElement("span");
    oldPrice.className = "old-price";
    oldPrice.textContent = formatPrice(book.oldPrice);

    const newPrice = document.createElement("span");
    newPrice.className = "new-price";
    newPrice.textContent = formatPrice(book.price);
    price.append(oldPrice, newPrice);

    const detailLink = document.createElement("a");
    detailLink.href = imageLink.href;
    detailLink.className = "btn btn-primary";
    detailLink.textContent = "Xem chi tiết";

    content.append(price, detailLink);
    card.append(imageLink, content);
    column.appendChild(card);
    return column;
}

function renderPagination(totalPages) {
    let pagination = document.getElementById("pagination");
    if (!pagination) {
        pagination = document.createElement("nav");
        pagination.id = "pagination";
        pagination.className = "d-flex justify-content-center align-items-center gap-2 mt-4 mb-4";
        pagination.setAttribute("aria-label", "Phân trang danh sách sách");
        bookList.insertAdjacentElement("afterend", pagination);
    }

    pagination.replaceChildren();
    if (totalPages <= 1) return;

    const addPageButton = (label, page, disabled = false, active = false) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.disabled = disabled;
        button.className = active ? "btn btn-primary" : "btn btn-outline-primary";
        button.addEventListener("click", () => {
            currentPage = page;
            renderBooks();
        });
        pagination.appendChild(button);
    };

    addPageButton("«", currentPage - 1, currentPage === 1);
    for (let page = 1; page <= totalPages; page += 1) {
        addPageButton(String(page), page, false, page === currentPage);
    }
    addPageButton("»", currentPage + 1, currentPage === totalPages);
}

function renderBooks() {
    const totalPages = Math.ceil(filteredBooks.length / BOOKS_PER_PAGE);
    currentPage = Math.min(currentPage, totalPages || 1);
    const start = (currentPage - 1) * BOOKS_PER_PAGE;
    const visibleBooks = filteredBooks.slice(start, start + BOOKS_PER_PAGE);

    bookList.replaceChildren(...visibleBooks.map(createBookCard));
    noBooks.hidden = filteredBooks.length !== 0;
    bookStatus.textContent = `Tìm thấy ${filteredBooks.length} sách`;
    renderPagination(totalPages);
}

function filterBooks() {
    const keyword = normalizeText(searchInput.value);
    const selectedPrice = priceFilter.value;
    const selectedCondition = conditionFilter.value;

    filteredBooks = books.filter((book) => {
        const searchableText = normalizeText([
            book.title,
            book.author,
            book.group,
            book.type,
            book.description
        ].join(" "));
        const matchesKeyword = !keyword || searchableText.includes(keyword);
        const matchesGroup = selectedGroup === "all" || book.group === selectedGroup;

        let matchesPrice = true;
        if (selectedPrice === "under-50000") matchesPrice = book.price < 50000;
        if (selectedPrice === "50000-100000") matchesPrice = book.price >= 50000 && book.price <= 100000;
        if (selectedPrice === "100000-200000") matchesPrice = book.price > 100000 && book.price <= 200000;
        if (selectedPrice === "over-200000") matchesPrice = book.price > 200000;

        let matchesCondition = true;
        if (selectedCondition === "90-100") matchesCondition = book.condition >= 90;
        if (selectedCondition === "70-89") matchesCondition = book.condition >= 70 && book.condition <= 89;
        if (selectedCondition === "under-70") matchesCondition = book.condition < 70;

        return matchesKeyword && matchesGroup && matchesPrice && matchesCondition;
    });

    if (sortOrder.value === "price-asc") filteredBooks.sort((a, b) => a.price - b.price);
    if (sortOrder.value === "price-desc") filteredBooks.sort((a, b) => b.price - a.price);

    currentPage = 1;
    renderBooks();
}

async function loadBooks() {
    bookList.setAttribute("aria-busy", "true");
    bookStatus.textContent = "Đang tải danh sách sách…";
    noBooks.hidden = true;

    try {
        const response = await fetch(BOOKS_DATA_URL, { headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("Dữ liệu sách phải là một mảng JSON.");

        const jsonBooks = data.filter((book) =>
            book && typeof book.id === "string" &&
            typeof book.title === "string" &&
            typeof book.group === "string" &&
            Number.isFinite(Number(book.price))
        ).map(normalizeBookRecord);

        if (!jsonBooks.length) throw new Error("Không có bản ghi sách hợp lệ trong JSON.");

        // JSON dần thay thế danh sách cũ; các ID chưa có trong JSON vẫn được giữ lại.
        const booksById = new Map(
            (typeof bookData !== "undefined" ? bookData : [])
                .map((book) => normalizeBookRecord(book))
                .map((book) => [book.id, book])
        );
        jsonBooks.forEach((book) => booksById.set(book.id, book));
        books = Array.from(booksById.values());
        filterBooks();
    } catch (error) {
        console.error("Không thể tải dữ liệu sách:", error);
        books = typeof bookData !== "undefined" ? bookData.map(normalizeBookRecord) : [];
        if (books.length) {
            filterBooks();
            bookStatus.textContent = "Đang dùng dữ liệu dự phòng; hãy chạy website qua Live Server để tải JSON.";
        } else {
            bookList.replaceChildren();
            noBooks.hidden = false;
            noBooks.textContent = "Không tải được dữ liệu sách. Hãy mở website bằng Live Server hoặc một local server.";
            bookStatus.textContent = "Lỗi tải dữ liệu";
        }
    } finally {
        bookList.removeAttribute("aria-busy");
    }
}

filterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    filterBooks();
});

searchInput.addEventListener("input", filterBooks);
priceFilter.addEventListener("change", filterBooks);
conditionFilter.addEventListener("change", filterBooks);
sortOrder.addEventListener("change", filterBooks);

document.querySelectorAll(".category-link").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        selectedGroup = link.dataset.group || "all";
        filterBooks();
    });
});

resetAllBooks.addEventListener("click", () => {
    searchInput.value = "";
    priceFilter.value = "";
    conditionFilter.value = "";
    sortOrder.value = "";
    selectedGroup = "all";
    currentPage = 1;
    filterBooks();
    bookList.scrollIntoView({ behavior: "smooth", block: "start" });
});

loadBooks();
