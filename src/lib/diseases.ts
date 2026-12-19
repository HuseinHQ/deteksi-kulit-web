// Key = string kelas persis dari API (model/class_names.txt). Jangan diubah.
export const DISEASES: Record<
  string,
  { id: string; en: string; urgent?: boolean }
> = {
  "Acne and Rosacea": { id: "Jerawat dan Rosacea", en: "Acne & Rosacea" },
  "Actinic Keratosis Basal Cell Carcinoma and other Malignant Lesions": {
    id: "Keratosis Aktinik, Karsinoma Sel Basal, dan Lesi Ganas Lainnya",
    en: "Actinic Keratosis, Basal Cell Carcinoma & Other Malignant Lesions",
    urgent: true,
  },
  "Atopic Dermatitis": { id: "Dermatitis Atopik", en: "Atopic Dermatitis" },
  "Bullous Disease": { id: "Penyakit Bulosa (Lepuh)", en: "Bullous Disease" },
  "Cellulitis Impetigo and other Bacterial Infections": {
    id: "Selulitis, Impetigo, dan Infeksi Bakteri Lainnya",
    en: "Cellulitis, Impetigo & Other Bacterial Infections",
  },
  Eczema: { id: "Eksim", en: "Eczema" },
  "Exanthems and Drug Eruptions": {
    id: "Eksantema dan Erupsi Obat",
    en: "Exanthems & Drug Eruptions",
  },
  "Hair Loss Alopecia and other Hair Diseases": {
    id: "Kerontokan Rambut, Alopesia, dan Penyakit Rambut Lainnya",
    en: "Hair Loss, Alopecia & Other Hair Diseases",
  },
  "Herpes HPV and other STDs": {
    id: "Herpes, HPV, dan Infeksi Menular Seksual Lainnya",
    en: "Herpes, HPV & Other STDs",
  },
  "Light Diseases and Disorders of Pigmentation": {
    id: "Penyakit Akibat Cahaya dan Gangguan Pigmentasi",
    en: "Light Diseases & Pigmentation Disorders",
  },
  "Lupus and other Connective Tissue diseases": {
    id: "Lupus dan Penyakit Jaringan Ikat Lainnya",
    en: "Lupus & Other Connective Tissue Diseases",
  },
  "Melanoma Skin Cancer Nevi and Moles": {
    id: "Melanoma, Kanker Kulit, Nevus, dan Tahi Lalat",
    en: "Melanoma, Skin Cancer, Nevi & Moles",
    urgent: true,
  },
  "Nail Fungus and other Nail Disease": {
    id: "Jamur Kuku dan Penyakit Kuku Lainnya",
    en: "Nail Fungus & Other Nail Diseases",
  },
  "Poison Ivy and other Contact Dermatitis": {
    id: "Dermatitis Kontak (termasuk Poison Ivy)",
    en: "Poison Ivy & Other Contact Dermatitis",
  },
  "Psoriasis Lichen Planus and related diseases": {
    id: "Psoriasis, Liken Planus, dan Penyakit Terkait",
    en: "Psoriasis, Lichen Planus & Related Diseases",
  },
  "Scabies Lyme Disease and other Infestations and Bites": {
    id: "Skabies, Penyakit Lyme, serta Infestasi dan Gigitan",
    en: "Scabies, Lyme Disease, Infestations & Bites",
  },
  "Seborrheic Keratoses and other Benign Tumors": {
    id: "Keratosis Seboroik dan Tumor Jinak Lainnya",
    en: "Seborrheic Keratoses & Other Benign Tumors",
  },
  "Systemic Disease": {
    id: "Gejala Kulit Penyakit Sistemik",
    en: "Systemic Disease",
  },
  "Tinea Ringworm Candidiasis and other Fungal Infections": {
    id: "Tinea (Kurap), Kandidiasis, dan Infeksi Jamur Lainnya",
    en: "Tinea, Ringworm, Candidiasis & Other Fungal Infections",
  },
  "Urticaria Hives": { id: "Urtikaria (Biduran)", en: "Urticaria (Hives)" },
  "Vascular Tumors": { id: "Tumor Vaskular", en: "Vascular Tumors" },
  Vasculitis: { id: "Vaskulitis", en: "Vasculitis" },
  "Warts Molluscum and other Viral Infections": {
    id: "Kutil, Moluskum, dan Infeksi Virus Lainnya",
    en: "Warts, Molluscum & Other Viral Infections",
  },
};

/** Label tampilan; jatuh ke string asli jika model mengeluarkan kelas baru. */
export const diseaseLabel = (kelas: string, lang: "id" | "en") =>
  DISEASES[kelas]?.[lang] ?? kelas;
