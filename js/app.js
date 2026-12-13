"use strict";

const DATA_PATH = "data/karya.json";
const SOURCE_LINKS = {
  "The Metropolitan Museum of Art": "https://www.metmuseum.org/art/collection",
  "The Metropolitan Museum of Art — Open Access": "https://www.metmuseum.org/art/collection",
  "The Metropolitan Museum of Art — Open Access; Wikimedia Commons (gambar)": "https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Wheat_Field_with_Cypresses_-_Google_Art_Project.jpg",
  "The Metropolitan Museum of Art; Wikimedia Commons (gambar)": "https://commons.wikimedia.org/wiki/File:Northeaster_by_Winslow_Homer_1895.jpg",
  "Art Institute of Chicago": "https://www.artic.edu/collection",
  "Art Institute of Chicago — koleksi karya Monet": "https://www.artic.edu/collection",
  "Art Institute of Chicago — koleksi karya Monet; Wikimedia Commons (gambar)": "https://commons.wikimedia.org/wiki/File:Claude_Monet-Waterlilies.jpg",
  "Art Institute of Chicago; Wikimedia Commons (gambar)": "https://commons.wikimedia.org/wiki/File:Le_panier_de_pommes,_par_Paul_C%C3%A9zanne.jpg",
  "Rijksmuseum": "https://www.rijksmuseum.nl/en/collection",
  "Rijksmuseum; Wikimedia Commons (gambar)": "https://commons.wikimedia.org/wiki/File:Forest_fire,_by_Raden_Saleh.jpg"
};

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll(".theme-toggle").forEach((button) => {
    const dark = theme === "dark";
    button.setAttribute("aria-label", dark ? "Aktifkan mode terang" : "Aktifkan mode gelap");
    const label = button.querySelector(".theme-label");
    if (label) label.textContent = dark ? "Mode terang" : "Mode gelap";
  });
}

function initTheme() {
  const savedTheme = localStorage.getItem("creg-theme");
  setTheme(savedTheme === "dark" ? "dark" : "light");
  document.querySelectorAll(".theme-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("creg-theme", nextTheme);
      setTheme(nextTheme);
    });
  });
}

function initAccessibility() {
  const root = document.documentElement;
  const textSizeOutput = document.querySelector(".text-size-value");
  const contrastToggle = document.querySelector(".contrast-toggle");
  const motionToggle = document.querySelector(".motion-toggle");
  const status = document.querySelector(".accessibility-status");
  const textSizes = ["100", "115", "130"];
  const savedTextSize = localStorage.getItem("creg-text-size");
  const initialTextSize = textSizes.includes(savedTextSize) ? savedTextSize : "100";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const savedReducedMotion = localStorage.getItem("creg-reduced-motion");
  let reducedMotion = savedReducedMotion === null ? prefersReducedMotion : savedReducedMotion === "true";

  const announceSettings = () => {
    if (!status) return;
    const textSize = root.dataset.textSize || "100";
    const contrast = root.dataset.contrast === "high" ? "tinggi" : "normal";
    status.textContent = `Ukuran teks ${textSize}%. Kontras ${contrast}. Animasi ${reducedMotion ? "dikurangi" : "normal"}.`;
  };
  const setTextSize = (size) => {
    root.dataset.textSize = size;
    if (textSizeOutput) textSizeOutput.textContent = `${size}%`;
    localStorage.setItem("creg-text-size", size);
    announceSettings();
  };
  const setContrast = (enabled) => {
    root.dataset.contrast = enabled ? "high" : "normal";
    if (contrastToggle) contrastToggle.setAttribute("aria-pressed", String(enabled));
    localStorage.setItem("creg-high-contrast", String(enabled));
    announceSettings();
  };
  const setReducedMotion = (enabled, persist = true) => {
    reducedMotion = enabled;
    root.dataset.reducedMotion = String(enabled);
    if (motionToggle) motionToggle.setAttribute("aria-pressed", String(enabled));
    if (persist) localStorage.setItem("creg-reduced-motion", String(enabled));
    announceSettings();
  };

  setTextSize(initialTextSize);
  setContrast(localStorage.getItem("creg-high-contrast") === "true");
  setReducedMotion(reducedMotion, savedReducedMotion !== null);

  document.querySelectorAll("[data-text-size]").forEach((button) => {
    button.addEventListener("click", () => {
      const currentIndex = textSizes.indexOf(root.dataset.textSize || "100");
      const direction = button.dataset.textSize === "increase" ? 1 : -1;
      const nextIndex = Math.max(0, Math.min(textSizes.length - 1, currentIndex + direction));
      setTextSize(textSizes[nextIndex]);
    });
  });
  document.querySelector(".text-size-reset")?.addEventListener("click", () => setTextSize("100"));
  contrastToggle?.addEventListener("click", () => {
    setContrast(root.dataset.contrast !== "high");
  });
  motionToggle?.addEventListener("click", () => setReducedMotion(!reducedMotion));
}

function initNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Buka navigasi");
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Buka navigasi" : "Tutup navigasi");
    nav.classList.toggle("is-open", !isOpen);
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      toggle.focus();
    }
  });
}

async function loadArtworks() {
  const response = await fetch(DATA_PATH);
  if (!response.ok) throw new Error(`Data karya tidak dapat dimuat (HTTP ${response.status}).`);
  const artworks = await response.json();
  if (!Array.isArray(artworks)) throw new Error("Format data karya tidak valid.");
  return artworks;
}

function artworkCard(artwork) {
  const article = document.createElement("article");
  article.className = "art-card reveal";

  const imageLink = document.createElement("button");
  imageLink.type = "button";
  imageLink.className = "art-card-image";
  imageLink.dataset.lightbox = "";
  imageLink.dataset.caption = `${artwork.judul} — ${artwork.seniman}`;
  imageLink.setAttribute("aria-label", `Perbesar gambar ${artwork.judul}`);

  const image = document.createElement("img");
  image.src = artwork.gambar;
  image.alt = `${artwork.judul}, karya ${artwork.seniman}`;
  image.width = 1200;
  image.height = 800;
  image.loading = "lazy";
  imageLink.append(image);

  const body = document.createElement("div");
  body.className = "art-card-body";
  const heading = document.createElement("h3");
  const titleLink = document.createElement("a");
  titleLink.href = `detail.html?id=${encodeURIComponent(artwork.id)}`;
  titleLink.textContent = artwork.judul;
  heading.append(titleLink);

  const meta = document.createElement("p");
  meta.className = "art-card-meta";
  meta.textContent = `${artwork.seniman} · ${artwork.tahun}`;
  const badge = document.createElement("span");
  badge.className = "category-badge";
  badge.textContent = artwork.kategori;
  body.append(heading, meta, badge);
  article.append(imageLink, body);
  return article;
}

function showLoadError(container, error) {
  container.replaceChildren();
  const message = document.createElement("p");
  message.className = "error-message";
  message.setAttribute("role", "alert");
  message.textContent = `${error.message} Pastikan situs dijalankan melalui server lokal, misalnya Live Server.`;
  container.append(message);
}

function initFeatured(artworks) {
  const container = document.querySelector("#featured-artworks");
  if (!container) return;
  const featuredIds = [1, 3, 6, 9];
  const featured = featuredIds.map((id) => artworks.find((artwork) => artwork.id === id)).filter(Boolean);
  container.replaceChildren(...featured.map(artworkCard));
  observeReveals();
}

function yearValue(artwork) {
  const year = String(artwork.tahun).match(/\d{4}/);
  return year ? Number(year[0]) : 0;
}

function initGallery(artworks) {
  const container = document.querySelector("#gallery-artworks");
  if (!container) return;
  const search = document.querySelector("#art-search");
  const category = document.querySelector("#category-filter");
  const medium = document.querySelector("#medium-filter");
  const sort = document.querySelector("#year-sort");
  const count = document.querySelector("#result-count");

  [...new Set(artworks.map((artwork) => artwork.kategori))].sort().forEach((value) => {
    category.add(new Option(value, value));
  });
  [...new Set(artworks.map((artwork) => artwork.medium))].sort().forEach((value) => {
    medium.add(new Option(value, value));
  });

  const render = () => {
    const query = search.value.trim().toLocaleLowerCase("id");
    const results = artworks.filter((artwork) => {
      const searchable = `${artwork.judul} ${artwork.seniman}`.toLocaleLowerCase("id");
      return searchable.includes(query)
        && (!category.value || artwork.kategori === category.value)
        && (!medium.value || artwork.medium === medium.value);
    });
    results.sort((first, second) => {
      const difference = yearValue(first) - yearValue(second);
      return sort.value === "newest" ? -difference : difference;
    });
    count.textContent = `${results.length} karya ditemukan`;
    if (results.length) {
      container.replaceChildren(...results.map(artworkCard));
    } else {
      const empty = document.createElement("p");
      empty.className = "empty-message";
      empty.textContent = "Tidak ada karya yang cocok. Coba ubah kata pencarian atau filter.";
      container.replaceChildren(empty);
    }
    observeReveals();
  };

  [search, category, medium, sort].forEach((control) => control.addEventListener("input", render));
  document.querySelector("#reset-filters").addEventListener("click", () => {
    search.value = "";
    category.value = "";
    medium.value = "";
    sort.value = "oldest";
    render();
    search.focus();
  });
  render();
}

function addMetadata(container, label, value) {
  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  description.textContent = value;
  container.append(term, description);
}

function sourceAnchor(source) {
  const link = document.createElement("a");
  link.href = SOURCE_LINKS[source] || "tentang.html";
  link.textContent = source;
  if (link.href.startsWith("https:")) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function updateDetailMetadata(artwork) {
  document.title = `${artwork.judul} | CREG Gallery`;
  const description = document.querySelector('meta[name="description"]');
  description.content = `${artwork.judul} karya ${artwork.seniman}: ${artwork.tahun}, ${artwork.medium}. Baca deskripsi, metadata, dimensi, dan kredit sumber di CREG Gallery.`;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = description.content;
  document.querySelector('meta[property="og:image"]').content = artwork.gambar;
  document.querySelector('meta[property="og:url"]').content = `detail.html?id=${encodeURIComponent(artwork.id)}`;
  document.querySelector('link[rel="canonical"]').href = `detail.html?id=${encodeURIComponent(artwork.id)}`;
}

function initDetail(artworks) {
  const container = document.querySelector("#detail-content");
  if (!container) return;
  const id = Number(new URLSearchParams(window.location.search).get("id"));
  const index = artworks.findIndex((artwork) => artwork.id === id);
  if (!Number.isInteger(id) || index < 0) {
    const message = document.createElement("section");
    message.className = "error-message";
    message.setAttribute("role", "alert");
    const heading = document.createElement("h1");
    heading.textContent = "Karya tidak ditemukan";
    const text = document.createElement("p");
    text.textContent = "ID pada alamat halaman tidak cocok dengan koleksi. Silakan kembali ke galeri dan pilih karya yang tersedia.";
    const link = document.createElement("a");
    link.href = "galeri.html";
    link.textContent = "Kembali ke galeri";
    message.append(heading, text, link);
    container.replaceChildren(message);
    document.querySelector("#breadcrumb-title").textContent = "Karya tidak ditemukan";
    document.title = "Karya Tidak Ditemukan | CREG Gallery";
    return;
  }

  const artwork = artworks[index];
  updateDetailMetadata(artwork);
  document.querySelector("#breadcrumb-title").textContent = artwork.judul;
  const layout = document.createElement("article");
  layout.className = "detail-layout";
  const figure = document.createElement("figure");
  figure.className = "detail-figure";
  const imageButton = document.createElement("button");
  imageButton.type = "button";
  imageButton.className = "detail-image-button";
  imageButton.dataset.lightbox = "";
  imageButton.dataset.caption = `${artwork.judul} — ${artwork.seniman}`;
  const image = document.createElement("img");
  image.src = artwork.gambar;
  image.alt = `${artwork.judul}, karya ${artwork.seniman}`;
  image.width = 1200;
  image.height = 800;
  image.loading = "lazy";
  imageButton.append(image);
  const caption = document.createElement("figcaption");
  caption.textContent = "Klik gambar untuk memperbesar.";
  figure.append(imageButton, caption);

  const info = document.createElement("div");
  info.className = "detail-info";
  const category = document.createElement("span");
  category.className = "category-badge";
  category.textContent = artwork.kategori;
  const heading = document.createElement("h1");
  heading.textContent = artwork.judul;
  const artist = document.createElement("p");
  artist.className = "detail-artist";
  artist.textContent = `${artwork.seniman} · ${artwork.tahun}`;
  const description = document.createElement("p");
  description.className = "detail-description";
  description.textContent = artwork.deskripsi;
  const metadata = document.createElement("dl");
  metadata.className = "metadata-list";
  addMetadata(metadata, "Tahun", artwork.tahun);
  addMetadata(metadata, "Medium", artwork.medium);
  addMetadata(metadata, "Dimensi", artwork.dimensi);
  addMetadata(metadata, "Kategori", artwork.kategori);

  const credit = document.createElement("section");
  credit.className = "source-credit";
  const creditHeading = document.createElement("h2");
  creditHeading.textContent = "Sumber dan lisensi";
  const sourceLine = document.createElement("p");
  sourceLine.append(document.createTextNode("Sumber: "), sourceAnchor(artwork.sumber));
  const licenseLine = document.createElement("p");
  licenseLine.textContent = `Lisensi: ${artwork.lisensi}`;
  credit.append(creditHeading, sourceLine, licenseLine);
  info.append(category, heading, artist, description, metadata, credit);

  const navigation = document.createElement("nav");
  navigation.className = "detail-navigation";
  navigation.setAttribute("aria-label", "Navigasi karya");
  const previous = artworks[index - 1];
  const next = artworks[index + 1];
  navigation.append(
    previous ? detailNavLink(previous, "← Karya sebelumnya") : detailNavLink(null, "← Kembali ke galeri"),
    next ? detailNavLink(next, "Karya berikutnya →") : detailNavLink(null, "Kembali ke galeri", true)
  );
  layout.append(figure, info);
  container.replaceChildren(layout, navigation);
}

function detailNavLink(artwork, label, right = false) {
  const link = document.createElement("a");
  link.className = "button";
  link.href = artwork ? `detail.html?id=${encodeURIComponent(artwork.id)}` : "galeri.html";
  link.textContent = artwork ? `${label}: ${artwork.judul}` : label;
  if (right) link.classList.add("next-link");
  return link;
}

function initSources(artworks) {
  const list = document.querySelector("#source-list");
  if (!list) return;
  const grouped = new Map();
  artworks.forEach((artwork) => {
    let institution = artwork.sumber;
    if (institution.startsWith("The Metropolitan Museum of Art")) institution = "The Metropolitan Museum of Art";
    if (institution.startsWith("Art Institute of Chicago")) institution = "Art Institute of Chicago";
    grouped.set(institution, (grouped.get(institution) || 0) + 1);
  });
  const entries = [...grouped.entries()].sort((first, second) => first[0].localeCompare(second[0], "id"));
  list.replaceChildren(...entries.map(([source, total]) => {
    const item = document.createElement("li");
    const name = document.createElement("strong");
    name.append(sourceAnchor(source));
    const count = document.createElement("span");
    count.textContent = `${total} ${total === 1 ? "karya tercatat" : "karya tercatat"} dalam koleksi ini`;
    item.append(name, count);
    return item;
  }));
}

function initLightbox() {
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-lightbox]");
    if (!trigger) return;
    const image = trigger.querySelector("img");
    if (!image) return;
    let dialog = document.querySelector("#image-lightbox");
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "lightbox";
      dialog.id = "image-lightbox";
      dialog.setAttribute("aria-label", "Gambar karya diperbesar");
      dialog.innerHTML = '<button class="lightbox-close" type="button" aria-label="Tutup gambar">×</button><img src="" alt=""><p class="lightbox-caption"></p>';
      document.body.append(dialog);
      dialog.addEventListener("click", (dialogEvent) => {
        if (dialogEvent.target === dialog) dialog.close();
      });
      dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());
    }
    const enlargedImage = dialog.querySelector("img");
    enlargedImage.src = image.src;
    enlargedImage.alt = image.alt;
    dialog.querySelector(".lightbox-caption").textContent = trigger.dataset.caption || image.alt;
    if (!dialog.open) dialog.showModal();
  });

  const existingDialog = document.querySelector("#image-lightbox");
  if (existingDialog) {
    existingDialog.addEventListener("click", (event) => {
      if (event.target === existingDialog) existingDialog.close();
    });
    existingDialog.querySelector(".lightbox-close").addEventListener("click", () => existingDialog.close());
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const openDialog = document.querySelector("#image-lightbox[open]");
      if (openDialog) openDialog.close();
    }
  });
}

function observeReveals() {
  const elements = document.querySelectorAll(".reveal:not([data-observed])");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true") {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  elements.forEach((element) => {
    element.dataset.observed = "true";
    observer.observe(element);
  });
}

async function initArtworkPages() {
  const page = document.body.dataset.page;
  if (!["home", "gallery", "detail", "about"].includes(page)) return;
  const container = document.querySelector("#featured-artworks, #gallery-artworks, #detail-content, #source-list");
  try {
    const artworks = await loadArtworks();
    if (page === "home") initFeatured(artworks);
    if (page === "gallery") initGallery(artworks);
    if (page === "detail") initDetail(artworks);
    if (page === "about") initSources(artworks);
  } catch (error) {
    if (container) showLoadError(container, error);
    const count = document.querySelector("#result-count");
    if (count)     count.textContent = "Koleksi belum dapat dimuat.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initAccessibility();
  initNavigation();
  initLightbox();
  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
  initArtworkPages();
});
