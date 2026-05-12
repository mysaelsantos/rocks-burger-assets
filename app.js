const typeLabels = {
  svg: {
    title: "Logos SVG",
    description: "Arquivos vetoriais indicados para impressões grandes, interfaces e edições.",
    icon: "SVG"
  },
  png: {
    title: "Imagens PNG",
    description: "Logos e fotos com preview direto para download individual.",
    icon: "PNG"
  },
  glb: {
    title: "Modelos GLB",
    description: "Arquivos 3D pesados hospedados externamente para download individual.",
    icon: "3D"
  }
};

const typeOrder = ["svg", "png", "glb"];
const state = {
  assets: [],
  filter: "all",
  query: ""
};

const sectionsEl = document.querySelector("#sections");
const statsEl = document.querySelector("#stats");
const searchInput = document.querySelector("#searchInput");
const filterButtons = [...document.querySelectorAll("[data-filter]")];

function normalize(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function matchesAsset(asset) {
  const typeMatch = state.filter === "all" || asset.type === state.filter;
  const query = normalize(state.query.trim());
  if (!query) return typeMatch;

  const haystack = normalize(`${asset.title} ${asset.name} ${asset.folder} ${asset.type}`);
  return typeMatch && haystack.includes(query);
}

function renderStats() {
  const counts = typeOrder.map((type) => ({
    type,
    count: state.assets.filter((asset) => asset.type === type).length
  }));

  statsEl.innerHTML = counts
    .map(
      ({ type, count }) => `
        <article class="stat-card">
          <p class="eyebrow">${typeLabels[type].title}</p>
          <strong>${count}</strong>
        </article>
      `
    )
    .join("");
}

function renderPreview(asset) {
  if (asset.type === "glb") {
    const previewSource = asset.previewUrl || asset.path;
    return `
      <div class="glb-preview">
        <model-viewer
          src="${previewSource}"
          alt="Preview 3D de ${asset.title}"
          camera-controls
          auto-rotate
          shadow-intensity="0.8"
          exposure="0.9"
        ></model-viewer>
        <span class="glb-fallback">GLB</span>
      </div>
    `;
  }

  return `<img src="${asset.path}" alt="Preview de ${asset.title}" loading="lazy" />`;
}

function renderAssetCard(asset) {
  const linkTarget = asset.external ? 'target="_blank" rel="noreferrer"' : `download="${asset.name}"`;
  return `
    <article class="asset-card">
      <div class="preview">${renderPreview(asset)}</div>
      <div class="file-body">
        <p class="file-title">${asset.title}</p>
        <div class="file-meta" aria-label="Detalhes do arquivo">
          <span class="meta-pill">${asset.type.toUpperCase()}</span>
          <span class="meta-pill">${asset.sizeLabel}</span>
          <span class="meta-pill folder">${asset.folder}</span>
        </div>
        <a class="download-button" href="${asset.path}" ${linkTarget}>
          Baixar arquivo
        </a>
      </div>
    </article>
  `;
}

function renderSections() {
  const visibleAssets = state.assets.filter(matchesAsset);

  if (!visibleAssets.length) {
    sectionsEl.innerHTML = `
      <div class="empty-state">
        <div>
          <p class="eyebrow">Nenhum arquivo encontrado</p>
          <p>Ajuste a busca ou escolha outro tipo de arquivo.</p>
        </div>
      </div>
    `;
    return;
  }

  sectionsEl.innerHTML = typeOrder
    .map((type) => {
      const assets = visibleAssets.filter((asset) => asset.type === type);
      if (!assets.length) return "";

      const info = typeLabels[type];
      return `
        <section class="asset-section" id="${type}" aria-labelledby="${type}-title">
          <div class="section-head">
            <div class="section-title">
              <span class="section-icon" aria-hidden="true">${info.icon}</span>
              <div>
                <h3 id="${type}-title">${info.title}</h3>
                <p>${info.description}</p>
              </div>
            </div>
            <span class="badge">${assets.length} arquivo${assets.length === 1 ? "" : "s"}</span>
          </div>
          <div class="asset-grid">
            ${assets.map(renderAssetCard).join("")}
          </div>
        </section>
      `;
    })
    .join("");
}

function render() {
  renderStats();
  renderSections();
}

async function loadManifest() {
  const response = await fetch("asset-manifest.json", { cache: "no-store" });
  if (!response.ok) throw new Error("Nao foi possivel carregar o manifest.");
  const manifest = await response.json();
  state.assets = manifest.assets;
  render();
}

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderSections();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.filter = button.dataset.filter;
    renderSections();
  });
});

loadManifest().catch(() => {
  sectionsEl.innerHTML = `
    <div class="empty-state">
      <div>
        <p class="eyebrow">Manifest indisponivel</p>
        <p>Execute <strong>npm run build</strong> para gerar a lista de assets.</p>
      </div>
    </div>
  `;
});
