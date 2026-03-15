const PAGE_SIZE = 48;

const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const emptyEl = document.getElementById('empty');
const galleryEl = document.getElementById('gallery');
const paginationEl = document.getElementById('pagination');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const pageInfoEl = document.getElementById('page-info');

let currentPage = 1;
let totalCount = 0;

function showLoading(show) {
    loadingEl.hidden = !show;
}

function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = !message;
}

function renderGallery(items) {
    galleryEl.innerHTML = '';
    items.forEach((item) => {
        const div = document.createElement('div');
        div.className = 'gallery-item';
        div.setAttribute('role', 'listitem');
        const img = document.createElement('img');
        img.src = item.url;
        img.alt = item.name;
        img.loading = 'lazy';
        div.appendChild(img);
        galleryEl.appendChild(div);
    });
}

function updatePagination(page, total, pageSize) {
    const totalPages = Math.ceil(total / pageSize) || 1;
    prevBtn.disabled = page <= 1;
    nextBtn.disabled = page >= totalPages;
    pageInfoEl.textContent = `Page ${page} of ${totalPages} (${total} images)`;
    paginationEl.hidden = total <= 0;
}

async function loadImages(page = 1) {
    showLoading(true);
    showError('');
    emptyEl.hidden = true;

    try {
        const response = await fetch(`/api/images?page=${page}&pageSize=${PAGE_SIZE}`);
        if (!response.ok) {
            throw new Error(`Failed to load images: ${response.status}`);
        }
        const data = await response.json();

        totalCount = data.totalCount;
        currentPage = data.page;

        if (data.items.length === 0 && data.totalCount === 0) {
            emptyEl.hidden = false;
        } else {
            renderGallery(data.items);
        }

        updatePagination(data.page, data.totalCount, data.pageSize);
    } catch (err) {
        showError(err.message || 'Failed to load images.');
    } finally {
        showLoading(false);
    }
}

prevBtn.addEventListener('click', () => {
    if (currentPage > 1) {
        loadImages(currentPage - 1);
    }
});

nextBtn.addEventListener('click', () => {
    const totalPages = Math.ceil(totalCount / PAGE_SIZE);
    if (currentPage < totalPages) {
        loadImages(currentPage + 1);
    }
});

loadImages(1);
