import { useSyncExternalStore } from "react";

export const CUSTOM_ICONS_STORAGE_KEY = "riwi_onboarding_custom_icons_v1";

let cachedIcons = null;
const listeners = new Set();

function readFromStorage() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_ICONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.dataUrl === "string" &&
        item.dataUrl.startsWith("data:image/")
    );
  } catch {
    return [];
  }
}

function writeToStorage(icons) {
  if (typeof window === "undefined") return true;
  try {
    window.localStorage.setItem(CUSTOM_ICONS_STORAGE_KEY, JSON.stringify(icons));
    return true;
  } catch {
    return false;
  }
}

function emitChange() {
  listeners.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === CUSTOM_ICONS_STORAGE_KEY) {
      cachedIcons = readFromStorage();
      emitChange();
    }
  });
}

export function getCustomIconsSnapshot() {
  if (cachedIcons === null) {
    cachedIcons = readFromStorage();
  }
  return cachedIcons;
}

export function subscribeCustomIcons(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCustomIcons() {
  return useSyncExternalStore(
    subscribeCustomIcons,
    getCustomIconsSnapshot,
    () => []
  );
}

export function getCustomIconById(iconId) {
  if (!iconId || typeof iconId !== "string") return null;
  return getCustomIconsSnapshot().find((icon) => icon.id === iconId) || null;
}

function createCustomIconId(label = "icono") {
  const slug = label
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 20);
  return `custom-icon-${slug || "img"}-${Date.now().toString(36)}`;
}

export function addCustomIcon({ label, dataUrl }) {
  const cleanLabel = (label || "Icono").trim().slice(0, 28) || "Icono";
  const newIcon = {
    id: createCustomIconId(cleanLabel),
    label: cleanLabel,
    dataUrl,
    createdAt: new Date().toISOString(),
  };

  const nextIcons = [newIcon, ...getCustomIconsSnapshot()];
  const saved = writeToStorage(nextIcons);
  if (!saved) {
    throw new Error(
      "No se pudo guardar el icono porque el almacenamiento local está lleno. Elimina algún icono antiguo e intenta de nuevo."
    );
  }
  cachedIcons = nextIcons;
  emitChange();
  return newIcon;
}

export function removeCustomIcon(iconId) {
  const nextIcons = getCustomIconsSnapshot().filter((icon) => icon.id !== iconId);
  writeToStorage(nextIcons);
  cachedIcons = nextIcons;
  emitChange();
}

function sanitizeSvg(svgText) {
  return svgText
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("No se pudo leer el archivo seleccionado."));
    reader.readAsDataURL(file);
  });
}

function resizeRasterToDataUrl(file, maxSize = 128) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const width = img.naturalWidth || maxSize;
        const height = img.naturalHeight || maxSize;
        const scale = Math.min(1, maxSize / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("No se pudo procesar la imagen."));
          return;
        }
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const dataUrl = canvas.toDataURL("image/png");
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("El archivo no es una imagen válida."));
    };

    img.src = objectUrl;
  });
}

export function deriveLabelFromFilename(filename = "") {
  const withoutExt = filename.replace(/\.[^/.]+$/, "");
  const cleaned = withoutExt.replace(/[-_]+/g, " ").trim();
  if (!cleaned) return "Icono personalizado";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1, 24);
}

export async function processUploadedIconFile(file) {
  if (!file) {
    throw new Error("Selecciona un archivo de imagen o SVG.");
  }

  const isSvg =
    file.type === "image/svg+xml" || /\.svg$/i.test(file.name || "");
  const isImage = file.type.startsWith("image/") || isSvg;

  if (!isImage) {
    throw new Error(
      "Formato no compatible. Sube una imagen SVG, PNG, JPG, WEBP, GIF o ICO."
    );
  }

  const maxRawBytes = 5 * 1024 * 1024;
  if (file.size > maxRawBytes) {
    throw new Error("El archivo supera los 5 MB. Elige un icono más ligero.");
  }

  let dataUrl;

  if (isSvg) {
    if (file.size > 300 * 1024) {
      throw new Error("El archivo SVG supera los 300 KB.");
    }
    const rawText = await file.text();
    if (!/<svg[\s>]/i.test(rawText)) {
      throw new Error("El archivo SVG no tiene una estructura válida.");
    }
    const cleanSvg = sanitizeSvg(rawText);
    dataUrl = `data:image/svg+xml;base64,${utf8ToBase64(cleanSvg)}`;
  } else {
    try {
      dataUrl = await resizeRasterToDataUrl(file, 128);
    } catch {
      if (file.size > 350 * 1024) {
        throw new Error(
          "No se pudo optimizar la imagen y supera el límite de 350 KB."
        );
      }
      dataUrl = await readFileAsDataUrl(file);
    }
  }

  return {
    label: deriveLabelFromFilename(file.name),
    dataUrl,
  };
}
