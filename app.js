import { renderSupplement } from './assets/dreamina-guidelines/dreamina.js?v=20261201';
const CATEGORY_MODEL_LAUNCH = 'model-launch-background';
const CATEGORY_CHARACTER = 'character-library';
const CATEGORY_ACTION = 'character-action';


const state = {
  images: [],
  characters: [],
  resources: [],
  resourceType: "overview",
  category: 'all',
  style: 'all',
  backgroundBrand: 'all',
  search: '',
};


const gallery = document.querySelector('#gallery');
const empty = document.querySelector('#empty');
const resultCount = document.querySelector('#result-count');
const syncState = document.querySelector('#sync-state');
const totalCount = document.querySelector('#total-count');
const modelLaunchCount = document.querySelector('#model-launch-count');
const characterCount = document.querySelector('#character-count');
const searchInput = document.querySelector('#search');
const dialog = document.querySelector('#preview-dialog');
const styleFilter = document.querySelector('#style-filter');
const brandFilter = document.querySelector('#brand-filter');
const characterDialog = document.querySelector('#character-dialog');
const characterViewsCanvas = document.querySelector('#character-views-canvas');
const characterDetailsCanvas = document.querySelector('#character-details-canvas');
const characterDetailCode = document.querySelector('#character-detail-code');
const characterDetailName = document.querySelector('#character-detail-name');
const characterDetailPrompt = document.querySelector('#character-detail-prompt');
const characterDetailSource = document.querySelector('#character-detail-source');
const copyCharacterPrompt = document.querySelector('#copy-character-prompt');
const copyCharacterViews = document.querySelector('#copy-character-views');
const copyCharacterDetails = document.querySelector('#copy-character-details');
const toolImageDialog = document.querySelector('#tool-image-dialog');
const toolImagePreview = document.querySelector('#tool-image-preview');
const toolImageTitle = document.querySelector('#tool-image-title');
const toolGallery = document.querySelector('#tool-gallery');
const multilingualToolDetail = document.querySelector('#multilingual-tool-detail');
const appstoreToolDetail = document.querySelector('#appstore-tool-detail');
const fashionMakeoverToolDetail = document.querySelector('#fashion-makeover-tool-detail');
const backgroundStyles = ['柔焦色场', '抽象扩散', '极简3D'];
const backgroundBrands = ['即梦', '小云雀'];
const characterAssetsCache = new Map();
let characterLoadRequest = 0;


const brandFamilies = {
  'jianying-capcut': ['剪映', 'CapCut'],
  'jimeng-dreamina': ['即梦', 'Dreamina', 'IP'],
  'xingtu-hypic': ['醒图', 'Hypic'],
  'xioyunqiao-pippit': ['小云雀', 'Pippit'],
};


const brandGuides = {
  '剪映': {
    image: 'assets/brand-guidelines/jianying/overview.png',
    sourceUrl: 'https://www.figma.com/design/ehZBGGERFm9wim6KUmM5B6/%E5%89%AA%E6%98%A0%E8%AE%BE%E8%AE%A1%E8%AF%AD%E8%A8%80-%E6%9B%B4%E6%96%B0?node-id=467-146331&t=E0AuhsftD5fHGOwp-1',
    fonts: [
      { role: '中文字体 · 标题', name: '汉仪雅酷黑', file: 'assets/brand-fonts/jianying/汉仪雅酷黑.zip', size: '9.2 MB' },
      { role: '中文字体 · 内文', name: '可口可乐文本体', file: 'assets/brand-fonts/jianying/可口可乐文本体.zip', size: '5.8 MB' },
      { role: '英文字体', name: 'Futura', file: 'assets/brand-fonts/jianying/Futura.zip', size: '405 KB' },
    ],
  },
  'CapCut': {
    image: 'assets/brand-guidelines/capcut/overview.png',
    sourceUrl: 'https://www.figma.com/design/iEv05yI0ie9tvrxs6pUbCv/UG%E8%A7%86%E8%A7%89%E8%B5%84%E4%BA%A7%E5%BA%93---%E5%89%AA%E6%98%A0-CapCut?node-id=210-76&t=bUQWPyKBxm9y7aEE-1',
    fonts: [
      { role: 'CC 字体 · 全场景适用', name: 'CapCut Sans Text', file: 'assets/brand-fonts/capcut/CapCut Sans Text.zip', size: '177 KB' },
      { role: '标题字体 · 仅运营设计用', name: 'Futura', file: 'assets/brand-fonts/capcut/CC运营标题字-futura.zip', size: '406 KB' },
    ],
  },
  '即梦': {
    image: 'assets/brand-guidelines/jimeng/overview.png',
    sourceUrl: 'https://www.figma.com/design/CsnIVi9Lmln5f4kxiVIrYz/%E5%8D%B3%E6%A2%A6AI%E5%93%81%E7%89%8C%E8%B5%84%E4%BA%A7?node-id=0-1&t=rHSpzwhKStj8C0CE-1',
    fonts: [
      { role: '中文字体 · 标题', name: '方正雅士黑', file: 'assets/brand-fonts/dreamina/方正雅士黑.zip', size: '4.9 MB' },
      { role: '中文字体 · 内文', name: '可口可乐文本体', file: 'assets/brand-fonts/dreamina/可口可乐文本体.zip', size: '5.8 MB' },
      { role: '英文字体', name: 'Floane', file: 'assets/brand-fonts/dreamina/Floane.zip', size: '113 KB' },
    ],
  },
  'Dreamina': {
    fonts: [
      { role: '英文字体', name: 'Floane', file: 'assets/brand-fonts/dreamina/Floane.zip', size: '113 KB' },
    ],
  },
  '醒图': {
    image: 'assets/brand-guidelines/xingtu/overview.png',
    sourceUrl: 'https://www.figma.com/design/xgNKURSvSnjPokiFQF1uHr/%E9%86%92%E5%9B%BE%E5%93%81%E7%89%8C%E8%A7%84%E8%8C%83%E6%89%8B%E5%86%8C-logo%E4%BD%BF%E7%94%A8?node-id=0-1&t=EJ9Pg9eH3pXmfn8M-1',
    fonts: [
      { role: '中文品牌字体', name: '方正兰亭黑', file: 'assets/brand-fonts/xingtu/方正兰亭黑.TTF', size: '2.3 MB' },
      { role: '英文品牌字体', name: 'Hypic', file: 'assets/brand-fonts/xingtu/HYPIC-REGULAR.OTF', size: '8.5 KB' },
      { role: '英文品牌字体', name: 'PingFang SC', file: 'https://github.com/gncoral/CapCut-AIKB-PoC/releases/download/brand-fonts-v1/pingfang.zip', size: '40.5 MB' },
      { role: '运营字体', name: '方正筑紫明朝 简', file: 'assets/brand-fonts/xingtu/方正FW筑紫明朝 简 D.TTF', size: '5.6 MB' },
      { role: '运营字体', name: '汉仪雅酷黑', file: 'assets/brand-fonts/xingtu/汉仪雅酷黑.zip', size: '9.2 MB' },
      { role: '运营字体', name: '方正雅士宋', file: 'assets/brand-fonts/xingtu/方正雅士宋.zip', size: '9.1 MB' },
    ],
  },
  'Hypic': {
    image: 'assets/brand-guidelines/hypic/overview.png',
    sourceUrl: 'https://www.figma.com/design/xgNKURSvSnjPokiFQF1uHr/%E9%86%92%E5%9B%BE%E5%93%81%E7%89%8C%E8%A7%84%E8%8C%83%E6%89%8B%E5%86%8C-logo%E4%BD%BF%E7%94%A8?node-id=0-1&t=YMYCIH97y5S85I17-1',
    fonts: [
      { role: '英文品牌字体', name: 'SF Pro Display', file: 'assets/brand-fonts/hypic/sf-pro-display.zip', size: '883 KB' },
      { role: '英文品牌字体', name: 'Hypic', file: 'assets/brand-fonts/hypic/HYPIC-REGULAR.OTF', size: '8.5 KB' },
    ],
  },
  '小云雀': {
    image: 'assets/brand-guidelines/xiaoyunque/overview.png',
    sourceUrl: 'https://www.figma.com/design/O6DV31oatGS2NMD30hEPaJ/%F0%9F%9F%A3-Pippit-%E6%96%B0%E5%93%81%E7%89%8C---logo---%E4%B8%AD%E5%9B%BD%E5%8C%BA%E7%89%A9%E6%96%99?node-id=1802-37125&t=GqvfFaEarcT5Tvxf-1',
    fonts: [
      { role: '中文品牌字体', name: '方正兰亭粗黑简体' },
      { role: '中文品牌字体', name: 'CapCut Sans Text', file: 'assets/brand-fonts/xiaoyunque/CapCut Sans Text.zip', size: '177 KB' },
      { role: '英文品牌字体', name: 'CapCut Sans Display' },
      { role: '英文品牌字体', name: 'TikTok Sans Text' },
      { role: '运营字体', name: '方正兰亭黑', file: 'assets/brand-fonts/xiaoyunque/方正兰亭黑.TTF', size: '2.3 MB' },
      { role: '运营字体', name: '方正筑紫明朝体' },
      { role: '运营字体', name: '造字工房品宋' },
    ],
  },
  'Pippit': {
    image: 'assets/brand-guidelines/pippit/overview.png',
    sourceUrl: 'https://www.figma.com/design/O6DV31oatGS2NMD30hEPaJ/%F0%9F%9F%A3-Pippit-%E6%96%B0%E5%93%81%E7%89%8C---logo---%E4%B8%AD%E5%9B%BD%E5%8C%BA%E7%89%A9%E6%96%99?node-id=1802-37125&t=GqvfFaEarcT5Tvxf-1',
  },
};


const brandSubnav = document.querySelector('#brand-subnav');
const selectedBrandName = document.querySelector('#selected-brand-name');
const brandContentTitle = document.querySelector('#brand-content-title');
const brandSourceLink = document.querySelector('#brand-source-link');
const brandSourcePending = document.querySelector('#brand-source-pending');
const brandGuideImage = document.querySelector('#brand-guide-image');
const brandContentEmpty = document.querySelector('#brand-content-empty');
const brandFonts = document.querySelector('#brand-fonts');
const brandFontList = document.querySelector('#brand-font-list');


function renderBrandFonts(fonts = []) {
  brandFonts.hidden = !fonts.length;
  brandFonts.open = false;
  document.querySelector("#brand-fonts-title").textContent = `字体下载 · ${fonts.length}`;
  brandFontList.replaceChildren(...fonts.map(font => {
    const item = document.createElement('article');
    item.className = 'brand-font-item';

    const copy = document.createElement('div');
    copy.className = 'brand-font-copy';
    const role = document.createElement('span');
    role.textContent = font.role;
    const name = document.createElement('strong');
    name.textContent = font.name;
    copy.append(role, name);

    item.append(copy);
    if (font.file) {
      const download = document.createElement('a');
      download.className = 'brand-font-download';
      download.href = font.file;
      download.download = '';
      download.setAttribute('aria-label', `下载${font.name}字体包`);
      download.title = `下载${font.name}字体包`;
      download.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v11m0 0 4-4m-4 4-4-4M5 18v2h14v-2"/></svg>`;
      item.append(download);
    }
    return item;
  }));
}


function renderBrandGuide(name) {
  const guide = brandGuides[name];
  selectedBrandName.textContent = name;
  brandContentTitle.textContent = `${name}品牌规范`;
  brandSourceLink.hidden = !guide?.sourceUrl;
  brandSourcePending.hidden = Boolean(guide?.sourceUrl);
  brandGuideImage.hidden = !guide?.image;
  brandContentEmpty.hidden = Boolean(guide?.image);
  renderBrandFonts(guide?.fonts);
  const hasSupplement = renderSupplement(name);
  if (hasSupplement) { brandContentEmpty.hidden = true; brandSourcePending.hidden = true; }
  document.querySelector("#brand-fonts-title").textContent = `字体下载 · ${brandFontList.children.length}`;


  if (!hasSupplement && guide?.sourceUrl) brandSourceLink.href = guide.sourceUrl;
  if (guide?.image) {
    brandGuideImage.src = guide.image;
    brandGuideImage.alt = `${name}品牌规范速览`;
  } else {
    brandGuideImage.removeAttribute('src');
    brandGuideImage.alt = '';
  }
}


function selectBrand(name, button) {
  renderBrandGuide(name);
  brandSubnav.querySelectorAll('.brand-option').forEach(option => {
    option.classList.toggle('active', option === button);
  });
}


function renderBrandOptions(family) {
  const names = brandFamilies[family] || [];
  brandSubnav.replaceChildren(...names.map((name, index) => {
    const button = document.createElement('button');
    button.className = `brand-option${index === 0 ? ' active' : ''}`;
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => selectBrand(name, button));
    return button;
  }));
  renderBrandGuide(names[0] || '');
}


document.querySelector('.brand-family-nav').addEventListener('click', event => {
  const button = event.target.closest('[data-brand-family]');
  if (!button) return;
  document.querySelectorAll('.brand-family').forEach(option => {
    option.classList.toggle('active', option === button);
  });
  renderBrandOptions(button.dataset.brandFamily);
});


renderBrandOptions('jianying-capcut');


document.querySelector('.tabs').addEventListener('click', event => {
  const tab = event.target.closest('[data-view]');
  if (!tab) return;


  document.querySelectorAll('.tab[data-view]').forEach(button => {
    button.classList.toggle('active', button === tab);
  });
  document.querySelectorAll('.view').forEach(view => {
    view.hidden = view.id !== `${tab.dataset.view}-view`;
  });
  if (tab.dataset.view === 'design-tools') showToolGallery();
  if (location.hash !== `#${tab.dataset.view}`) history.replaceState(null, '', location.pathname + location.search + `#${tab.dataset.view}`);
});

function showToolGallery() {
  appstoreToolDetail.hidden = true;
  toolGallery.hidden = false;
  multilingualToolDetail.hidden = true;
  fashionMakeoverToolDetail.hidden = true;
}

function showMultilingualTool() {
  appstoreToolDetail.hidden = true;
  toolGallery.hidden = true;
  multilingualToolDetail.hidden = false;
  fashionMakeoverToolDetail.hidden = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showFashionMakeoverTool() {
  appstoreToolDetail.hidden = true;
  toolGallery.hidden = true;
  multilingualToolDetail.hidden = true;
  fashionMakeoverToolDetail.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelector('#open-multilingual-tool').addEventListener('click', showMultilingualTool);
document.querySelector('#open-fashion-makeover-tool').addEventListener('click', showFashionMakeoverTool);
document.querySelector('#back-to-tool-gallery').addEventListener('click', () => {
  showToolGallery();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
document.querySelector('#back-from-fashion-makeover').addEventListener('click', () => {
  showToolGallery();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

function activateHashView() {
  const hashView = location.hash.slice(1);
  const hashTab = document.querySelector(`.tab[data-view="${hashView}"]`);
  if (hashTab) hashTab.click();
}

activateHashView();
window.addEventListener('hashchange', activateHashView);


function safeText(value) {
  return String(value ?? '');
}


function sourceLabel(image) {
  if (image.category === CATEGORY_ACTION) return 'Figma · 人物动作库';
  if (image.source === 'figma') return 'Figma · 模型上新背景';
  return image.source || image.platform || '参考素材';
}


function matches(image) {
  if (state.category !== 'all' && image.category !== state.category) return false;
  if (state.style !== 'all' && image.style !== state.style && !(image.tags || []).includes(state.style)) return false;
  if (state.backgroundBrand !== 'all' && image.brand !== state.backgroundBrand && !(image.tags || []).includes(state.backgroundBrand)) return false;
  if (!state.search) return true;
  const haystack = [image.title, image.source, image.category, ...(image.tags || [])]
    .map(safeText)
    .join(' ')
    .toLowerCase();
  return haystack.includes(state.search.toLowerCase());
}


function matchesCharacter(character) {
  if (state.category !== 'all' && state.category !== CATEGORY_CHARACTER) return false;
  if (!state.search) return true;
  const haystack = [character.code, character.alias, character.prompt, ...(character.tags || [])]
    .map(safeText)
    .join(' ')
    .toLowerCase();
  return haystack.includes(state.search.toLowerCase());
}


function characterThumbnailName(character) {
  const source = character.thumbnailSrc || character.viewsSrc || character.src || '';
  return source.split('/').pop()?.split('?')[0] || '';
}


function characterCardImage(character, folder) {
  if (character.source === "lark") return character.thumbnailSrc || character.viewsSrc;
  const name = characterThumbnailName(character);
  return name ? `assets/${folder}/${name}?v=progressive-images-2` : (character.thumbnailSrc || character.viewsSrc || character.src);
}


function openPreview(image) {
  document.querySelector('#preview-image').src = image.src;
  document.querySelector('#preview-image').alt = image.title || '图片预览';
  document.querySelector('#preview-title').textContent = image.title || '未命名';
  const link = document.querySelector('#preview-link');
  link.href = image.url || image.figmaUrl || image.src;
  dialog.showModal();
}


function makeCard(image) {
  const card = document.createElement('article');
  card.className = 'card';
  if (image.category === CATEGORY_ACTION) card.classList.add('action-card');
  card.tabIndex = 0;
  card.setAttribute('aria-label', `预览 ${image.title || '图片'}`);


  const mediaStage = document.createElement('div');
  mediaStage.className = 'card-media-stage';
  if (image.thumbnailSrc) {
    mediaStage.style.setProperty('--preview-image', `url("${image.thumbnailSrc}")`);
  }


  const img = document.createElement('img');
  img.className = 'card-media';
  img.src = image.cardSrc || image.src;
  img.alt = image.title || '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer-when-downgrade';
  const markLoaded = () => mediaStage.classList.add('is-loaded');
  img.addEventListener('load', markLoaded, { once: true });
  if (img.complete && img.naturalWidth) markLoaded();
  mediaStage.append(img);


  const meta = document.createElement('div');
  meta.className = 'card-meta';


  const title = document.createElement('div');
  title.className = 'card-title';
  title.textContent = image.title || '未命名';


  const source = document.createElement('div');
  source.className = 'card-source';
  source.textContent = sourceLabel(image);


  meta.append(title, source);
  card.append(mediaStage, meta);


  if (image.source === 'figma') {
    const badge = document.createElement('span');
    badge.className = 'figma-badge';
    badge.textContent = 'Figma 已同步';
    card.append(badge);
  }


  const backgroundStyle = image.style || backgroundStyles.find(style => (image.tags || []).includes(style));
  if (backgroundStyle) {
    const styleBadge = document.createElement('span');
    styleBadge.className = 'style-badge';
    styleBadge.textContent = backgroundStyle === '极简3D' ? '极简 3D' : backgroundStyle;
    card.append(styleBadge);
  }


  const backgroundBrand = image.brand || backgroundBrands.find(brand => (image.tags || []).includes(brand));
  if (backgroundBrand) {
    const brandBadge = document.createElement('span');
    brandBadge.className = 'brand-badge';
    brandBadge.textContent = backgroundBrand;
    card.append(brandBadge);
  }


  card.addEventListener('click', () => openPreview(image));
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPreview(image);
    }
  });


  return card;
}


function drawCanvasMessage(canvas, message) {
  canvas.width = 1200;
  canvas.height = 900;
  const context = canvas.getContext('2d');
  context.fillStyle = '#eeedeb';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#77777f';
  context.font = '500 24px system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(message, canvas.width / 2, canvas.height / 2);
}


function drawCharacterCrop(canvas, src, crop) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const safeCrop = crop || { x: 0, y: 0, width: 1, height: 1 };
      const sx = Math.round(safeCrop.x * image.naturalWidth);
      const sy = Math.round(safeCrop.y * image.naturalHeight);
      const sw = Math.max(1, Math.round(safeCrop.width * image.naturalWidth));
      const sh = Math.max(1, Math.round(safeCrop.height * image.naturalHeight));
      canvas.width = sw;
      canvas.height = sh;
      canvas.getContext('2d').drawImage(image, sx, sy, sw, sh, 0, 0, sw, sh);
      resolve();
    };
    image.onerror = () => reject(new Error('图片读取失败'));
    image.src = src;
  });
}


function loadCharacterAssets(character) {
  if (character.viewsSrc && character.detailsSrc) {
    return Promise.resolve({ viewsSrc: character.viewsSrc, detailsSrc: character.detailsSrc });
  }
  if (!characterAssetsCache.has(character.code)) {
    const request = fetch(`data/character-details/${encodeURIComponent(character.code)}.json?v=character-detail-1`)
      .then(response => {
        if (!response.ok) throw new Error(`高清素材读取失败 HTTP ${response.status}`);
        return response.json();
      })
      .then(assets => {
        if (!assets.viewsSrc || !assets.detailsSrc) throw new Error('高清素材数据不完整');
        return assets;
      });
    characterAssetsCache.set(character.code, request);
  }
  return characterAssetsCache.get(character.code);
}


function prefetchCharacterAssets(characters = state.characters) {
  characters.forEach(character => {
    loadCharacterAssets(character).catch(() => {
      characterAssetsCache.delete(character.code);
    });
  });
}


async function openCharacter(character) {
  const requestId = ++characterLoadRequest;
  const viewsStage = characterViewsCanvas.closest('.character-image-stage');
  const detailsStage = characterDetailsCanvas.closest('.character-image-stage');
  characterDetailCode.textContent = character.code;
  characterDetailName.textContent = character.alias;
  characterDetailPrompt.textContent = character.prompt || '这个人物还没有填写 Prompt。';
  characterDetailSource.href = character.url || character.src;
  characterDetailSource.textContent = character.source === 'lark' ? '打开人物资产文档 ↗' : '打开 Figma 源画板 ↗';
  copyCharacterPrompt.dataset.prompt = character.prompt || '';
  copyCharacterPrompt.textContent = '复制 Prompt';
  copyCharacterViews.textContent = '复制三视图';
  copyCharacterDetails.textContent = '复制细节图';
  copyCharacterPrompt.disabled = !character.prompt;
  copyCharacterViews.disabled = true;
  copyCharacterDetails.disabled = true;
  viewsStage.classList.add('is-loading');
  detailsStage.classList.add('is-loading');
  if (!character.thumbnailSrc) drawCanvasMessage(characterViewsCanvas, '图片准备中…');
  if (!character.detailsPreviewSrc) drawCanvasMessage(characterDetailsCanvas, '图片准备中…');
  characterDialog.showModal();


  if (character.thumbnailSrc) {
    drawCharacterCrop(characterViewsCanvas, character.thumbnailSrc).catch(() => {});
  }
  if (character.detailsPreviewSrc) {
    drawCharacterCrop(characterDetailsCanvas, character.detailsPreviewSrc).catch(() => {});
  }


  try {
    const assets = await loadCharacterAssets(character);
    if (requestId !== characterLoadRequest) return;
    await Promise.all([
      drawCharacterCrop(characterViewsCanvas, assets.viewsSrc),
      drawCharacterCrop(characterDetailsCanvas, assets.detailsSrc),
    ]);
    if (requestId !== characterLoadRequest) return;
    viewsStage.classList.remove('is-loading');
    detailsStage.classList.remove('is-loading');
    copyCharacterViews.disabled = false;
    copyCharacterDetails.disabled = false;
  } catch (error) {
    if (requestId !== characterLoadRequest) return;
    viewsStage.classList.remove('is-loading');
    detailsStage.classList.remove('is-loading');
    if (!character.thumbnailSrc) drawCanvasMessage(characterViewsCanvas, '图片加载失败，请稍后重试');
    if (!character.detailsPreviewSrc) drawCanvasMessage(characterDetailsCanvas, '图片加载失败，请稍后重试');
    console.error(error);
  }
}


function makeCharacterCard(character) {
  const card = document.createElement('article');
  card.className = 'card character-card';
  card.tabIndex = 0;
  card.setAttribute('aria-label', `查看 ${character.code} ${character.alias}`);


  const cover = document.createElement('div');
  cover.className = 'character-cover';
  const previewSrc = characterCardImage(character, 'character-previews');
  if (previewSrc) cover.style.setProperty('--character-preview', `url("${previewSrc}")`);
  const image = document.createElement('img');
  image.src = characterCardImage(character, 'character-card-thumbnails');
  image.alt = `${character.code} ${character.alias}`;
  image.loading = 'eager';
  image.decoding = 'async';
  const markCharacterLoaded = () => cover.classList.add('is-loaded');
  image.addEventListener('load', markCharacterLoaded, { once: true });
  if (image.complete && image.naturalWidth) markCharacterLoaded();
  cover.append(image);


  const meta = document.createElement('div');
  meta.className = 'card-meta';
  const title = document.createElement('div');
  title.className = 'character-card-title';
  const code = document.createElement('span');
  code.className = 'character-code';
  code.textContent = character.code;
  const alias = document.createElement('span');
  alias.className = 'character-alias';
  alias.textContent = character.alias;
  title.append(code, alias);


  const tags = document.createElement('div');
  tags.className = 'character-tags';
  ['三视图', '细节图', 'Prompt'].forEach(label => {
    const tag = document.createElement('span');
    tag.textContent = label;
    tags.append(tag);
  });


  const prompt = document.createElement('p');
  prompt.className = 'character-card-prompt';
  const promptLabel = document.createElement('strong');
  promptLabel.textContent = 'Prompt：';
  const promptText = document.createElement('span');
  promptText.textContent = character.prompt || '暂未填写';
  prompt.append(promptLabel, promptText);


  const copyPrompt = document.createElement('button');
  copyPrompt.className = 'character-card-copy';
  copyPrompt.type = 'button';
  copyPrompt.title = '复制完整 Prompt';
  copyPrompt.setAttribute('aria-label', `复制 ${character.code} 的 Prompt`);
  copyPrompt.disabled = !character.prompt;
  copyPrompt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="10" height="10" rx="2"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path></svg>';
  copyPrompt.addEventListener('click', async event => {
    event.stopPropagation();
    if (!character.prompt) return;
    try {
      await navigator.clipboard.writeText(character.prompt);
      copyPrompt.classList.add('copied');
      copyPrompt.title = '已复制';
      copyPrompt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10"></path></svg>';
      window.setTimeout(() => {
        copyPrompt.classList.remove('copied');
        copyPrompt.title = '复制完整 Prompt';
        copyPrompt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="10" height="10" rx="2"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path></svg>';
      }, 1600);
    } catch {
      copyPrompt.title = '复制失败，请点开人物详情复制';
    }
  });


  meta.append(title, tags, prompt, copyPrompt);
  card.append(cover, meta);


  card.addEventListener('click', () => openCharacter(character));
  card.addEventListener('pointerenter', () => prefetchCharacterAssets([character]), { once: true });
  card.addEventListener('focus', () => prefetchCharacterAssets([character]), { once: true });
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openCharacter(character);
    }
  });
  return card;
}


function render() {
  const filteredImages = state.category === CATEGORY_CHARACTER ? [] : state.images.filter(matches);
  const filteredCharacters = state.characters.filter(matchesCharacter);
  const filteredResources = state.resources.filter(resource => (state.category === "all" || state.category === "benefit-expression") && (state.category !== "benefit-expression" || resource.kind === state.resourceType) && (!state.search || JSON.stringify(resource).toLowerCase().includes(state.search.toLowerCase())));
  const cards = [
    ...filteredImages.map(makeCard),
    ...filteredCharacters.map(makeCharacterCard),
    ...(state.category === "all" || (state.category === "benefit-expression" && state.resourceType === "overview") ? rightsOverviewCards() : filteredResources.map(makeResourceCard)),
  ];
  renderRightsFilters();
  gallery.classList.toggle('resource-gallery', state.category === 'benefit-expression');
  gallery.classList.toggle('character-gallery', state.category === CATEGORY_CHARACTER);
  document.querySelector('.status-hint').textContent = state.category === CATEGORY_ACTION
    ? '人物动作库 · Figma 快照 2026.09.07'
    : state.category === 'benefit-expression' ? '按表达目的分类 · 23 个真实案例' : state.category === CATEGORY_CHARACTER ? '三视图、脸部身份卡与身份锁定 Prompt' : '精选视觉素材 · 保留原始来源';
  gallery.replaceChildren(...cards);
  empty.hidden = cards.length !== 0;
  resultCount.textContent = state.category === CATEGORY_CHARACTER
    ? `${filteredCharacters.length} 个人物`
    : state.category === "benefit-expression" && state.resourceType === "overview" ? `${cards.length} 类表达 · 23 个案例` : `${cards.length} 项素材`;
  totalCount.textContent = state.images.length + state.characters.length + state.resources.length;
  modelLaunchCount.textContent = state.images.filter(image => image.category === CATEGORY_MODEL_LAUNCH).length;
  characterCount.textContent = state.characters.length;
  document.querySelector('#character-action-count').textContent = state.images.filter(image => image.category === CATEGORY_ACTION).length;
  document.querySelectorAll('[data-brand-count]').forEach(count => {
    const brand = count.dataset.brandCount;
    count.textContent = state.images.filter(image => image.category === CATEGORY_MODEL_LAUNCH && (image.brand === brand || (image.tags || []).includes(brand))).length;
  });
}


document.querySelector('#category-chips').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  state.category = button.dataset.category;
  styleFilter.hidden = state.category !== CATEGORY_MODEL_LAUNCH;
  if (styleFilter.hidden) {
    state.style = 'all';
    state.backgroundBrand = 'all';
    document.querySelectorAll('[data-style]').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.style === 'all');
    });
    document.querySelectorAll('[data-background-brand]').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.backgroundBrand === 'all');
    });
  }
  document.querySelectorAll('[data-category]').forEach(chip => {
    chip.classList.toggle('active', chip === button);
  });
  render();
  if (state.category === CATEGORY_CHARACTER) {
    window.setTimeout(() => prefetchCharacterAssets(), 80);
  }
});


styleFilter.addEventListener('click', event => {
  const button = event.target.closest('[data-style]');
  if (!button) return;
  state.style = button.dataset.style;
  document.querySelectorAll('[data-style]').forEach(chip => {
    chip.classList.toggle('active', chip === button);
  });
  render();
});


brandFilter.addEventListener('click', event => {
  const button = event.target.closest('[data-background-brand]');
  if (!button) return;
  state.backgroundBrand = button.dataset.backgroundBrand;
  document.querySelectorAll('[data-background-brand]').forEach(chip => {
    chip.classList.toggle('active', chip === button);
  });
  render();
});


searchInput.addEventListener('input', () => {
  state.search = searchInput.value.trim();
  render();
});


document.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});


document.querySelector('#character-dialog-close').addEventListener('click', () => characterDialog.close());
characterDialog.addEventListener('click', event => {
  if (event.target === characterDialog) characterDialog.close();
});


copyCharacterPrompt.addEventListener('click', async () => {
  const prompt = copyCharacterPrompt.dataset.prompt || '';
  if (!prompt) return;
  try {
    await navigator.clipboard.writeText(prompt);
    copyCharacterPrompt.textContent = '已复制';
    window.setTimeout(() => { copyCharacterPrompt.textContent = '复制 Prompt'; }, 1600);
  } catch {
    copyCharacterPrompt.textContent = '复制失败，请手动选择';
  }
});


async function copyCanvasImage(canvas, button, successLabel) {
  try {
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(value => value ? resolve(value) : reject(new Error('图片生成失败')), 'image/png');
    });
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    button.textContent = successLabel;
    window.setTimeout(() => {
      button.textContent = button === copyCharacterViews ? '复制三视图' : '复制细节图';
    }, 1600);
  } catch {
    button.textContent = '复制失败';
  }
}


copyCharacterViews.addEventListener('click', () => copyCanvasImage(characterViewsCanvas, copyCharacterViews, '三视图已复制'));
copyCharacterDetails.addEventListener('click', () => copyCanvasImage(characterDetailsCanvas, copyCharacterDetails, '细节图已复制'));


document.querySelectorAll('[data-tool-image]').forEach(button => {
  button.addEventListener('click', () => {
    toolImagePreview.src = button.dataset.toolImage;
    toolImagePreview.alt = button.dataset.toolTitle || '案例图片';
    toolImageTitle.textContent = button.dataset.toolTitle || '案例图片';
    toolImageDialog.showModal();
  });
});


document.querySelector('#tool-image-dialog-close').addEventListener('click', () => toolImageDialog.close());
toolImageDialog.addEventListener('click', event => {
  if (event.target === toolImageDialog) toolImageDialog.close();
});


async function copyToolCommand(button) {
  const command = document.querySelector(button.dataset.commandTarget || '#tool-command').textContent.trim();
  try {
    await navigator.clipboard.writeText(command);
    const original = button.textContent;
    button.textContent = '已复制';
    window.setTimeout(() => { button.textContent = original; }, 1600);
  } catch {
    button.textContent = '复制失败，请手动选择';
  }
}


document.querySelector('#copy-tool-command').addEventListener('click', event => copyToolCommand(event.currentTarget));
document.querySelector('#copy-tool-command-inline').addEventListener('click', event => copyToolCommand(event.currentTarget));
document.querySelector('#copy-fashion-command').dataset.commandTarget = '#fashion-tool-command';
document.querySelector('#copy-fashion-command-inline').dataset.commandTarget = '#fashion-tool-command';
document.querySelector('#copy-fashion-command').addEventListener('click', event => copyToolCommand(event.currentTarget));
document.querySelector('#copy-fashion-command-inline').addEventListener('click', event => copyToolCommand(event.currentTarget));


async function load() {
  try {
    state.resources = await fetch('data/benefit-cases.json').then(r=>{if(!r.ok)throw Error('权益表达读取失败');return r.json()});
    const imageResponse = await fetch('data/images.json');
    if (!imageResponse.ok) throw new Error(`图片库读取失败 HTTP ${imageResponse.status}`);
    const images = await imageResponse.json();
    if (!Array.isArray(images)) throw new Error('图库数据格式错误');
    state.images = images;
    let actionLoadFailed = false;
    try {
      const actionResponse = await fetch('data/character-actions.json');
      if (!actionResponse.ok) throw new Error('人物动作库读取失败');
      const actions = await actionResponse.json();
      if (!Array.isArray(actions)) throw new Error('人物动作库数据格式错误');
      state.images = [...images, ...actions];
    } catch (error) { actionLoadFailed = true; console.error(error); }
    const figmaCount = images.filter(image => image.source === 'figma').length;
    syncState.textContent = figmaCount ? `已同步 ${figmaCount} 张图片 · 人物加载中…` : '等待首次 Figma 同步';
    render();

    try {
      const characterResponse = await fetch('data/characters.json');
      const characters = characterResponse.ok ? await characterResponse.json() : [];
      if (!Array.isArray(characters)) throw new Error('人物数据格式错误');
      state.characters = characters;
      syncState.textContent = figmaCount || characters.length
        ? `已同步 ${figmaCount} 张背景 · ${state.images.length - images.length} 张动作 · ${characters.length} 个人物${actionLoadFailed ? ' · 动作库读取失败' : ''}`
        : '等待首次 Figma 同步';
      render();
    } catch (characterError) {
      syncState.textContent = `已同步 ${figmaCount} 张图片 · 人物读取失败`;
      console.error(characterError);
    }
  } catch (error) {
    syncState.textContent = '图库读取失败';
    empty.hidden = false;
    empty.querySelector('h2').textContent = '无法读取图库';
    empty.querySelector('p').textContent = error.message;
  }
}


function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function resourceLink(text, href, className = 'resource-source') {
  const link = el('a', className, text);
  link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer';
  return link;
}
const resourceDialog = el('dialog','resource-dialog');
resourceDialog.setAttribute('aria-labelledby','resource-dialog-title');
const resourceClose = el('button','resource-close');
resourceClose.type='button';resourceClose.setAttribute('aria-label','关闭权益详情');
resourceClose.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
resourceClose.addEventListener('click',()=>resourceDialog.close());
const resourceBody = el('div','resource-dialog-body');resourceDialog.append(resourceClose,resourceBody);document.body.append(resourceDialog);
resourceDialog.addEventListener('click',e=>{if(e.target===resourceDialog){const r=resourceDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)resourceDialog.close();}});
function caseImage(item, full=false) {
 const img=el('img','rights-case-image');img.src=full?item.src:item.previewSrc;img.alt=item.title+' · 原始项目案例';img.loading=full?'eager':'lazy';img.decoding='async';return img;
}
function openResource(item) {
 resourceBody.replaceChildren();const heading=el('h2','',item.title);heading.id='resource-dialog-title';
 const visual=el('div','rights-case-full');visual.append(caseImage(item,true));
 resourceBody.append(el('span','resource-kicker',item.typeTitle+' · '+item.brand),heading,el('p','resource-lead',item.summary),visual,el('h3','','表达要点'));
 const steps=el('ol','resource-steps');item.structure.forEach(s=>steps.append(el('li','',s)));
 resourceBody.append(steps,el('p','resource-tip',item.tip),resourceLink('打开原图 ↗',item.src),document.createTextNode('　'),resourceLink('查看原文档 ↗',item.sourceUrl));resourceDialog.showModal();
}
function makeResourceCard(item) {
 const card=el('article','resource-card');const open=el('button','resource-art-button');open.type='button';open.setAttribute('aria-label','查看'+item.title);open.append(caseImage(item));open.addEventListener('click',()=>openResource(item));
 const body=el('div','resource-card-body');body.append(el('span','resource-kicker',item.typeTitle+' · '+item.brand),el('h2','',item.title),el('p','',item.summary));
 const footer=el('div','resource-card-footer');const detail=el('button','','查看案例大图 →');detail.type='button';detail.addEventListener('click',()=>openResource(item));footer.append(detail,resourceLink('原文档 ↗',item.sourceUrl));body.append(footer);card.append(open,body);return card;
}
const rightsGroups=[
 {kind:'compare',label:'效果对比',question:'用了之后，效果好在哪里？',summary:'用同一素材的前后变化，直接证明效果提升。',use:'去水印 · 高清导出 · 美颜美体',ids:['01','02','04'],steps:'原始画面 → 处理结果 → 关键差异'},
 {kind:'process',label:'功能说明',question:'这个功能，能帮我做什么？',summary:'把输入、处理和结果串起来，说明功能如何起作用。',use:'AI 文字成片 · 智能字幕 · AI 剪辑',ids:['05','08','10'],steps:'输入需求 → 自动处理 → 输出结果'},
 {kind:'content',label:'内容扩展',question:'开通后，能获得更多什么？',summary:'展示真实内容与容量，让更多选择、更大空间看得见。',use:'海量模板 · 商用音乐 · 团队空间',ids:['15','16','17'],steps:'代表内容 → 阵列展开 → 数量或容量'},
 {kind:'member',label:'会员权益',question:'为什么值得开通这个会员？',summary:'突出会员身份、专属能力或优惠，说明开通价值。',use:'会员升级 · 广告解锁 · 优惠订阅',ids:['19','21','22'],steps:'会员身份 → 专属权益 → 开通条件'}
];
function selectRightsGroup(kind){state.category='benefit-expression';state.resourceType=kind;document.querySelectorAll('[data-category]').forEach(b=>b.classList.toggle('active',b.dataset.category===state.category));render();}
function makeRightsGroupCard(group){
 const items=state.resources.filter(i=>i.kind===group.kind);const card=el('article','rights-group-card');
 const open=el('button','rights-group-open');open.type='button';open.setAttribute('aria-label','浏览'+group.label+'案例');
 const art=el('div','rights-group-images');for(const id of group.ids){const item=items.find(i=>i.id==='rights-case-'+id);if(item)art.append(caseImage(item));}open.append(art);
 const body=el('div','rights-group-copy');body.append(el('span','resource-kicker',group.label+' · '+items.length+' 个案例'),el('h2','',group.question),el('p','',group.summary),el('div','rights-group-use',group.use),el('div','rights-group-steps',group.steps),el('span','rights-group-action','浏览'+group.label+'案例 →'));open.append(body);open.addEventListener('click',()=>selectRightsGroup(group.kind));card.append(open);return card;
}
function rightsOverviewCards(){return rightsGroups.filter(g=>!state.search||JSON.stringify(g).toLowerCase().includes(state.search.toLowerCase())||state.resources.some(i=>i.kind===g.kind&&JSON.stringify(i).toLowerCase().includes(state.search.toLowerCase()))).map(makeRightsGroupCard);}
function renderRightsFilters(){
 let row=document.querySelector('#rights-type-filter');if(!row){row=el('div','rights-navigation');row.id='rights-type-filter';gallery.before(row);}
 row.hidden=state.category!=='benefit-expression';row.replaceChildren();
 const overview=state.resourceType==='overview';const current=rightsGroups.find(g=>g.kind===state.resourceType);
 const intro=el('div','rights-intro');intro.append(el('h1','',overview?'你想向用户说明什么？':current.question),el('p','',overview?'先选表达目的，再看对应案例。四类均保留真实项目原图与表达要点。':current.summary+' 适用：'+current.use));row.append(intro);
 const nav=el('div','template-filters');for(const [kind,label] of [['overview','分类总览'],...rightsGroups.map(g=>[g.kind,g.label])]){
 const count=state.resources.filter(i=>i.kind===kind).length;const btn=el('button',state.resourceType===kind?'active':'',label+(kind==='overview'?'':' '+count));btn.type='button';btn.setAttribute('aria-pressed',String(state.resourceType===kind));btn.addEventListener('click',()=>{state.resourceType=kind;render();});nav.append(btn);}row.append(nav);
 gallery.classList.toggle('rights-overview',state.category==='benefit-expression'&&overview);
 document.querySelector('#benefit-count').textContent=state.resources.length;
}
let templateItems=[];let templateGroup='全部';
async function loadAppstoreTemplates(){
  if(!templateItems.length){const r=await fetch('data/appstore-templates.json');if(!r.ok)throw Error('模板读取失败');templateItems=await r.json();}
  const filters=document.querySelector('#template-filters');filters.replaceChildren();
  for(const group of ['全部','素材应用','模板套用','AI 生成','能力总览']){const b=el('button',group===templateGroup?'active':'',group);b.type='button';b.setAttribute('aria-pressed',String(group===templateGroup));b.addEventListener('click',()=>{templateGroup=group;loadAppstoreTemplates();});filters.append(b);}
  const grid=document.querySelector('#template-grid');grid.replaceChildren();
  for(const item of templateItems.filter(i=>templateGroup==='全部'||i.group===templateGroup)){
    const card=el('article','template-card');const visual=el('div','template-card-visual');const image=el('img');image.src=item.src;image.alt=item.title+'原始 Figma 骨架';image.loading='lazy';visual.append(image);
    const text=el('div','template-card-copy');text.append(el('span','resource-kicker',item.code+' · '+item.group),el('h2','',item.title),el('p','',item.use),el('div','template-structure',item.structure),resourceLink('在 Figma 中使用 ↗',item.sourceUrl));card.append(visual,text);grid.append(card);
  }
}
document.querySelector('#open-appstore-tool').addEventListener('click',()=>{
  toolGallery.hidden=true;multilingualToolDetail.hidden=true;fashionMakeoverToolDetail.hidden=true;appstoreToolDetail.hidden=false;
  loadAppstoreTemplates().catch(e=>{document.querySelector('#template-grid').textContent=e.message;});window.scrollTo({top:0,behavior:'smooth'});
});
document.querySelector('#back-from-appstore').addEventListener('click',showToolGallery);
document.querySelector('#template-to-multilingual').addEventListener('click',showMultilingualTool);

await load();
if(new URLSearchParams(location.search).get('category')){document.querySelector('[data-category="'+new URLSearchParams(location.search).get('category')+'"]')?.click();}
if(new URLSearchParams(location.search).get('tool')==='appstore'){document.querySelector('[data-view="design-tools"]').click();document.querySelector('#open-appstore-tool').click();}

if(new URLSearchParams(location.search).get("brand")){document.querySelector('[data-brand-family="jimeng-dreamina"]')?.click();brandSubnav.querySelectorAll("button").forEach(b=>{if(b.textContent===new URLSearchParams(location.search).get("brand"))b.click();});}
