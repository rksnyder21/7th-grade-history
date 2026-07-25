// Materials Manager - Google Drive & Custom Teacher Material Importer

const STORAGE_KEY = "indiana_7th_ss_custom_materials";

export class MaterialsManager {
  constructor() {
    this.materials = this.loadMaterials();
  }

  loadMaterials() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : this.getDefaultSampleMaterials();
    } catch (e) {
      console.warn("Could not load stored materials:", e);
      return this.getDefaultSampleMaterials();
    }
  }

  saveMaterials() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.materials));
    } catch (e) {
      console.error("Failed to save custom materials:", e);
    }
  }

  getDefaultSampleMaterials() {
    return [
      {
        id: "mat-sample-1",
        title: "Teacher Notes: Ancient Silk Road Geography & Trade Items",
        sourceType: "Google Drive Document",
        sourceUrl: "https://drive.google.com/drive/folders/sample",
        unitId: "unit-3",
        standardCode: "7.1.4",
        content: `
          <h3>Teacher Resource: Silk Road Exploration Activity</h3>
          <p>These notes were imported from Google Drive to supplement Unit 3 (Medieval Trade Networks).</p>
          <p><strong>Key Trade Commodities:</strong></p>
          <ul>
            <li><strong>China:</strong> Silk, porcelain, tea, paper, gunpowder.</li>
            <li><strong>India:</strong> Spices (black pepper, cinnamon), cotton, gemstones.</li>
            <li><strong>Middle East & Mediterranean:</strong> Olive oil, wine, glassware, carpets.</li>
          </ul>
          <p><strong>Impact of Geography:</strong> Caravan traders had to traverse the Taklamakan Desert and high mountain passes of the Pamir Mountains before reaching Central Asian oases like Samarkand.</p>
        `,
        dateAdded: new Date().toLocaleDateString()
      }
    ];
  }

  addMaterial({ title, sourceType, sourceUrl, unitId, standardCode, content }) {
    const newMaterial = {
      id: "mat-" + Date.now(),
      title: title || "Imported Google Drive Document",
      sourceType: sourceType || "Google Drive Document",
      sourceUrl: sourceUrl || "",
      unitId: unitId || "unit-1",
      standardCode: standardCode || "7.1.1",
      content: content || "<p>No content provided.</p>",
      dateAdded: new Date().toLocaleDateString()
    };

    this.materials.unshift(newMaterial);
    this.saveMaterials();
    return newMaterial;
  }

  deleteMaterial(id) {
    this.materials = this.materials.filter(m => m.id !== id);
    this.saveMaterials();
  }

  getMaterialsForUnit(unitId) {
    return this.materials.filter(m => m.unitId === unitId);
  }

  getMaterialsForStandard(standardCode) {
    return this.materials.filter(m => m.standardCode === standardCode);
  }

  getAllMaterials() {
    return this.materials;
  }
}
