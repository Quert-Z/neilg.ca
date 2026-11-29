const tracks = document.querySelector("#tracks");
const template = document.querySelector("#card");
const publish = document.querySelector("#publish");
const choose = document.querySelector("#choose");
const drop = document.querySelector("#drop");
const status = document.querySelector("#status");
const cards = new Map();
let working = false;

function updateButtons() {
  publish.disabled = working || !cards.size || [...cards.values()].some((card) => !card.ready);
  choose.disabled = working;
  for (const card of cards.values()) {
    for (const control of card.form.elements) control.disabled = working || card.reviewing;
  }
}

function message(element, value, error = false) {
  element.textContent = value;
  element.classList.toggle("error", error);
}

async function review(card, fields) {
  card.ready = false;
  card.reviewing = true;
  updateButtons();
  message(card.message, "Reading track and artwork…");
  try {
    const result = await window.music.preview(card.id, fields ?? {});
    const { track, suggested, artwork, error, existing } = result;
    if (track || (!fields && suggested)) {
      const values = track ?? suggested;
      for (const name of ["title", "artist", "album", "effect"]) {
        card.form.elements.namedItem(name).value = values[name] ?? "";
      }
      card.form.elements.track_no.value = values.tn ?? values.track_no ?? "";
    }
    card.image.hidden = !artwork;
    if (artwork) card.image.src = artwork;
    else card.image.removeAttribute("src");
    card.ready = Boolean(track);
    message(card.message, error ?? (existing ? "Already in catalog. Publishing verifies the existing audio." : "Ready to publish."), Boolean(error));
  } catch (error) {
    message(card.message, error.message, true);
  } finally {
    card.reviewing = false;
    updateButtons();
  }
}

function addCard(file) {
  const node = template.content.firstElementChild.cloneNode(true);
  const form = node.querySelector("form");
  const card = { ...file, form, image: node.querySelector("img"), message: node.querySelector(".message"), ready: false };
  node.querySelector("h2").textContent = file.filename;
  cards.set(card.id, card);
  tracks.append(node);
  form.addEventListener("input", () => {
    card.ready = false;
    message(card.message, "Refresh the preview to apply your edits.");
    updateButtons();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    review(card, Object.fromEntries(new FormData(form)));
  });
  node.querySelector(".remove").addEventListener("click", async () => {
    try {
      await window.music.remove(card.id);
      cards.delete(card.id);
      node.remove();
      updateButtons();
    } catch (error) {
      message(status, error.message, true);
    }
  });
  const cover = node.querySelector(".cover");
  cover.addEventListener("click", async () => {
    const fields = Object.fromEntries(new FormData(form));
    try {
      const filename = await window.music.cover(card.id);
      if (!filename) return;
      cover.title = filename;
      await review(card, fields);
    } catch (error) {
      message(card.message, error.message, true);
    }
  });
  return review(card);
}

async function addFiles(getFiles) {
  if (working) return;
  working = true;
  updateButtons();
  try {
    const files = await getFiles();
    const names = new Set([...cards.values()].map((card) => card.filename.toLowerCase()));
    let duplicates = false;
    for (const file of files) {
      const key = file.filename.toLowerCase();
      if (names.has(key)) {
        duplicates = true;
        await window.music.remove(file.id);
      } else {
        names.add(key);
        await addCard(file);
      }
    }
    if (files.length) message(status, duplicates ? "Files with the same name were skipped." : "Review the selected tracks.");
  } catch (error) {
    message(status, error.message, true);
  } finally {
    working = false;
    updateButtons();
  }
}

choose.addEventListener("click", () => addFiles(window.music.choose));
document.querySelector("#site").addEventListener("click", () => {
  window.music.site().catch((error) => message(status, error.message, true));
});
window.addEventListener("dragover", (event) => {
  event.preventDefault();
  if (!working) drop.classList.add("drag");
});
window.addEventListener("dragleave", (event) => {
  if (!event.relatedTarget) drop.classList.remove("drag");
});
window.addEventListener("drop", (event) => {
  event.preventDefault();
  drop.classList.remove("drag");
  const paths = [...event.dataTransfer.files].map((file) => window.music.filePath(file));
  if (!working && !paths.some((path) => /\.mp3$/i.test(path))) {
    message(status, "Drop one or more MP3 files.", true);
    return;
  }
  addFiles(() => window.music.drop(paths));
});

window.music.onProgress((value) => message(status, value));
publish.addEventListener("click", async () => {
  working = true;
  updateButtons();
  message(status, "Preparing upload…");
  try {
    await window.music.publish([...cards.keys()]);
    cards.clear();
    tracks.replaceChildren();
    message(status, "Published to GitHub. Vercel will deploy from main.");
  } catch (error) {
    message(status, error.message + " You can retry this batch.", true);
  } finally {
    working = false;
    updateButtons();
  }
});
