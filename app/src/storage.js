const STORAGE_KEY = "cv-data";

function isValidCv(cv) {
  return Boolean(cv && cv.general && cv.experience && cv.education && cv.skills);
}

export function load(defaults) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidCv(parsed)) return parsed;
    }
  } catch (error) {
    console.warn("Could not load the saved CV, using the defaults.", error);
  }
  return structuredClone(defaults);
}

export function save(cv) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
    return true;
  } catch (error) {
    console.warn("Could not save the CV.", error);
    return false;
  }
}
