const uploadInput = document.getElementById("upload");
const downloadBtn = document.getElementById("download");
const previewImg = document.getElementById("previewImg");
const fileNameEl = document.getElementById("fileName");
const statusEl = document.getElementById("status");

const templateImg = new Image();
templateImg.src = "template.jpeg";

let userImg = null;
let templateReady = false;

// Base template size provided by you.
const BASE_TEMPLATE = {
  width: 1068,
  height: 1280,
};

// Fixed woman-photo area on the 1068x1280 flyer (in pixels).
// Adjust these 4 numbers if you want to fine-tune the placement.
const FIXED_SLOT_PX = {
  x: 336,
  y: 388,
  w: 304,
  h: 392,
};

templateImg.onload = () => {
  templateReady = true;
  if (userImg) {
    downloadBtn.disabled = false;
    statusEl.textContent = "Ready. Click Download Flyer.";
  }
};

templateImg.onerror = () => {
  statusEl.textContent = "Template could not be loaded. Check template.jpeg.";
};

function drawCover(ctx, image, box) {
  const imgRatio = image.width / image.height;
  const boxRatio = box.w / box.h;

  let drawW;
  let drawH;

  if (imgRatio > boxRatio) {
    drawH = box.h;
    drawW = drawH * imgRatio;
  } else {
    drawW = box.w;
    drawH = drawW / imgRatio;
  }

  const x = box.x + (box.w - drawW) / 2;
  const y = box.y + (box.h - drawH) / 2;

  ctx.drawImage(image, x, y, drawW, drawH);
}

uploadInput.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  const fileURL = URL.createObjectURL(file);
  const img = new Image();

  img.onload = () => {
    userImg = img;
    previewImg.src = fileURL;
    previewImg.hidden = false;
    fileNameEl.textContent = file.name;

    if (templateReady) {
      downloadBtn.disabled = false;
      statusEl.textContent = "Ready. Click Download Flyer.";
    } else {
      statusEl.textContent = "Image loaded. Waiting for template...";
    }
  };

  img.onerror = () => {
    statusEl.textContent = "Could not read that image. Please choose another file.";
  };

  img.src = fileURL;
});

downloadBtn.addEventListener("click", () => {
  if (!userImg || !templateReady) {
    return;
  }

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = templateImg.naturalWidth;
  canvas.height = templateImg.naturalHeight;

  const box = {
    x: (FIXED_SLOT_PX.x / BASE_TEMPLATE.width) * canvas.width,
    y: (FIXED_SLOT_PX.y / BASE_TEMPLATE.height) * canvas.height,
    w: (FIXED_SLOT_PX.w / BASE_TEMPLATE.width) * canvas.width,
    h: (FIXED_SLOT_PX.h / BASE_TEMPLATE.height) * canvas.height,
  };

  ctx.drawImage(templateImg, 0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  drawCover(ctx, userImg, box);
  ctx.restore();

  const link = document.createElement("a");
  link.download = "IWD_Civic_Leadership_Hub_Flyer.png";
  link.href = canvas.toDataURL("image/png");
  link.click();

  statusEl.textContent = "Flyer downloaded.";
});
